import prisma from '../../db/client.js';
import logger from '../../utils/logger.js';
import { randomUUID } from 'crypto';
import { taskSignal } from '../../utils/taskSignal.js';
import { taskQueue } from '../../core/jobQueue.js';
import { userPropertiesService } from '../user/properties.js';
import { refreshTiktokShopToken } from '../tiktokshop/api.js';
import { refreshGoogleToken } from '../google/api.js';

const CURRENT_TASK_PROPERTY = "TASK_MANAGER_CURRENT_TASK";


async function getTaskHistory(userId) {
  try {
    // 1. Query từ bảng TaskMetric
    const metrics = await prisma.taskMetric.findMany({
      where: {
        userId: userId
      },
      orderBy: {
        createdAt: 'desc' // Lấy mới nhất trước
      },
      take: 20 // Giới hạn 20 task gần nhất 
    });

    // 2. Map dữ liệu DB sang format JSON cũ để Frontend hiểu
    const history = metrics.map(metric => {
      let message = "";

      if (metric.status === 'COMPLETED') {
        message = `Hoàn tất! (Tổng cộng ${metric.rowsWritten} dòng mới)`;
      } else if (metric.status === 'QUEUED') {
        message = "Đang chờ xử lý...";
      } else if (metric.status === 'RUNNING') {
        message = "Đang xử lý...";
      } else if (metric.status === 'CANCELLED') {
        message = "Task đã bị dừng bởi người dùng";
      } else if (metric.status === 'FAILED') {
        message = "Thất bại";
      } else {
        message = metric.status;
      }

      return {
        status: metric.status,
        taskId: metric.taskId,
        message: message,
        timestamp: metric.createdAt.toISOString(), // Chuyển Date object sang chuỗi ISO
        description: metric.description || metric.taskType, // Fallback nếu description null
        runType: metric.runType || "MANUAL"
      };
    });

    return history;

  } catch (error) {
    console.error(`Lỗi khi lấy history từ TaskMetric: ${error.message}`);
    return [];
  }
}


export async function deleteTaskHistory(userId) {
  try {
    // 1. Xóa tất cả bản ghi trong bảng TaskMetric của user này
    const result = await prisma.taskMetric.deleteMany({
      where: {
        userId: userId
      }
    });

    // 3. Trả về kết quả
    if (result.count === 0) {
      logger.info(`User ${userId} yêu cầu xóa history nhưng không tìm thấy bản ghi nào.`);
      return "Lịch sử đã trống.";
    }

    logger.info(`Đã xóa vĩnh viễn ${result.count} dòng lịch sử task cho user ${userId}`);
    return `Đã xóa thành công ${result.count} bản ghi lịch sử.`;

  } catch (error) {
    logger.error(`Lỗi khi xóa lịch sử task cho user ${userId}: ${error.message}`);
    throw new Error("Lỗi hệ thống khi xóa lịch sử.");
  }
}

async function initiateTask(userId, taskData) {
  const { taskType, params, description, runType, scheduleId, sendEmail } = taskData;

  // 1. Tạo Task ID và đối tượng Task mới
  const taskId = randomUUID();
  const createdAt = new Date().toISOString();

  const newTask = {
    sendEmail: sendEmail,
    taskId: taskId,
    taskType: taskType,
    description: description,
    params: params,
    status: "QUEUED",
    progress: {
      processed: 0,
      total: 0,
      message: "Đang chờ xử lý...",
      totalNewRows: 0,
    },
    createdAt: createdAt,
    runType: runType,
    chunks: [],
    tempData: [],
    nextChunkIndex: 0,

    scheduleId: scheduleId || null,
  };

  await prisma.taskMetric.create({
    data: {
      taskId: taskId,
      userId: userId,
      taskType: taskType,
      status: "QUEUED",
      description: description || "",
      runType: runType || "MANUAL",
      scheduleId: scheduleId || null,

      // Lưu toàn bộ config đầu vào vào cột JSONB mới
      inputParams: {
        ...params,
        sendEmail: sendEmail, // Lưu tùy chọn gửi mail vào đây luôn
        taskType: taskType
      }
    }
  });

  // 3. Save task to user settings with optimistic locking
  await userPropertiesService.setUserSetting(userId, CURRENT_TASK_PROPERTY, newTask);

  logger.info(`Đã khởi tạo task ${taskId} cho user ${userId}`);
  return newTask;
}

async function executeTaskSchedule(userId, task) {
  // 1. Lấy settings hiện tại
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { settings: true }
  });
  const currentSettings = user?.settings || {};

  // Lấy taskId từ chính task object
  const taskId = task.taskId;

  if (task.status !== "QUEUED") {
    throw new Error(`Task ${taskId} đã ở trạng thái ${task.status}, không thể thực thi.`);
  }

  let accessToken, refreshToken;
  if (task.taskType.startsWith("FACEBOOK")) {
    accessToken = currentSettings["FACEBOOK_ACCESS_TOKEN"];
  }
  else if (task.taskType.startsWith("TIKTOKSHOP")) {
    refreshToken = currentSettings["TIKTOKSHOP_REFRESH_TOKEN"];

    if (!refreshToken) {
      throw new Error("Không tìm thấy Refresh Token cho TikTokShop");
    }

    // Refresh token ngay khi lấy thông tin
    try {
      const newTokenData = await refreshTiktokShopToken(refreshToken);
      accessToken = newTokenData.access_token;

      // Lưu token mới vào user properties
      await userPropertiesService.updateUserSettings(userId, {
        TIKTOKSHOP_ACCESS_TOKEN: newTokenData.access_token,
        TIKTOKSHOP_REFRESH_TOKEN: newTokenData.refresh_token
      });

      logger.info(`Đã refresh TikTokShop token cho user ${userId}`);
    } catch (refreshError) {
      logger.error(`Lỗi refresh TikTokShop token: ${refreshError.message}`);
      throw new Error(`Không thể refresh TikTokShop token: ${refreshError.message}`);
    }

  }

  else if (task.taskType.startsWith("GOOGLE_")) {
    refreshToken = currentSettings["GOOGLE_REFRESH_TOKEN"];

    if (!refreshToken) {
      throw new Error("Không tìm thấy Refresh Token cho Google Ads");
    }

    // Refresh token ngay khi lấy thông tin
    try {
      const newTokenData = await refreshGoogleToken(refreshToken);
      accessToken = newTokenData.access_token;

      // Lưu token mới vào user properties
      await userPropertiesService.updateUserSettings(userId, {
        GOOGLE_ACCESS_TOKEN: newTokenData.access_token,
        GOOGLE_REFRESH_TOKEN: newTokenData.refresh_token
      });

      logger.info(`Đã refresh Google Ads token cho user ${userId}`);
    } catch (refreshError) {
      logger.error(`Lỗi refresh Google Ads token: ${refreshError.message}`);
      throw new Error(`Không thể refresh Google Ads token: ${refreshError.message}`);
    }

  }
  else if (task.taskType.startsWith("TIKTOK")) {
    accessToken = currentSettings["TIKTOK_ACCESS_TOKEN"];
  } else if (task.taskType.startsWith("POSCAKE")) {
    accessToken = currentSettings["POSCAKE_ACCESS_TOKEN"];
  } else if (task.taskType.startsWith("PANCAKE")) {
    accessToken = currentSettings["PANCAKE_USER_TOKEN"];
  }

  if (!accessToken) {
    throw new Error(`Không tìm thấy Access Token cho ${task.taskType}`);
  }

  // 5. Cập nhật trạng thái task 
  task.status = "RUNNING";
  task.progress.message = "Đã gửi đến hàng đợi xử lý...";

  // 6. [QUAN TRỌNG] Thêm task vào hàng đợi (BullMQ)
  try {
    await taskQueue.add('process-job', {
      task: task, // Toàn bộ object task
      userId: userId, // ID của user để worker cập nhật lại settings
      accessToken: accessToken // Token để worker sử dụng
    }, {
      jobId: taskId
    });

    logger.info(`Đã thêm task ${task.taskId} vào hàng đợi.`);
    return task; // Trả về task (đã cập nhật status)

  } catch (queueError) {
    logger.error(`Lỗi khi thêm task vào hàng đợi: ${queueError.message}`);
    // (Bạn có thể implement logic để rollback status task về 'QUEUED' ở đây)
    throw new Error("Lỗi hệ thống khi xếp hàng tác vụ.");
  }
}

async function executeTask(userId) {
  // 1. Lấy settings hiện tại
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { settings: true }
  });
  const currentSettings = user?.settings || {};

  // 2. Load task từ key cố định
  const task = currentSettings[CURRENT_TASK_PROPERTY];

  // 3. Validate task
  if (!task) {
    throw new Error("Không có task nào đang chờ (CURRENT_TASK is null).");
  }

  // Lấy taskId từ chính task object
  const taskId = task.taskId;

  if (task.status !== "QUEUED") {
    throw new Error(`Task ${taskId} đã ở trạng thái ${task.status}, không thể thực thi.`);
  }

  let accessToken, refreshToken;
  if (task.taskType.startsWith("FACEBOOK")) {
    accessToken = currentSettings["FACEBOOK_ACCESS_TOKEN"];
  } else if (task.taskType.startsWith("TIKTOKSHOP")) {
    refreshToken = currentSettings["TIKTOKSHOP_REFRESH_TOKEN"];

    if (!refreshToken) {
      throw new Error("Không tìm thấy Refresh Token cho TikTokShop");
    }

    // Refresh token ngay khi lấy thông tin
    try {
      const newTokenData = await refreshTiktokShopToken(refreshToken);
      accessToken = newTokenData.access_token;

      // Lưu token mới vào user properties
      await userPropertiesService.updateUserSettings(userId, {
        TIKTOKSHOP_ACCESS_TOKEN: newTokenData.access_token,
        TIKTOKSHOP_REFRESH_TOKEN: newTokenData.refresh_token
      });

      logger.info(`Đã refresh TikTokShop token cho user ${userId}`);
    } catch (refreshError) {
      logger.error(`Lỗi refresh TikTokShop token: ${refreshError.message}`);
      throw new Error(`Không thể refresh TikTokShop token: ${refreshError.message}`);
    }

  } else if (task.taskType.startsWith("TIKTOK")) {
    accessToken = currentSettings["TIKTOK_ACCESS_TOKEN"];
  } else if (task.taskType.startsWith("POSCAKE")) {
    accessToken = currentSettings["POSCAKE_ACCESS_TOKEN"];
  } else if (task.taskType.startsWith("PANCAKE")) {
    accessToken = currentSettings["PANCAKE_USER_TOKEN"];
  } else if (task.taskType.startsWith("GOOGLE_")) {
    refreshToken = currentSettings["GOOGLE_REFRESH_TOKEN"];

    if (!refreshToken) {
      throw new Error("Không tìm thấy Refresh Token cho Google Ads");
    }

    // Refresh token ngay khi lấy thông tin
    try {
      const newTokenData = await refreshGoogleToken(refreshToken);
      accessToken = newTokenData.access_token;

      // Lưu token mới vào user properties
      await userPropertiesService.updateUserSettings(userId, {
        GOOGLE_ACCESS_TOKEN: newTokenData.access_token,
        GOOGLE_REFRESH_TOKEN: newTokenData.refresh_token
      });

      logger.info(`Đã refresh Google Ads token cho user ${userId}`);
    } catch (refreshError) {
      logger.error(`Lỗi refresh Google Ads token: ${refreshError.message}`);
      throw new Error(`Không thể refresh Google Ads token: ${refreshError.message}`);
    }
  }

  if (!accessToken) {
    throw new Error(`Không tìm thấy Access Token cho ${task.taskType}`);
  }

  // 5. Update task status with optimistic locking
  task.status = "RUNNING";
  task.progress.message = "Đã gửi đến hàng đợi xử lý...";

  await userPropertiesService.setUserSetting(userId, CURRENT_TASK_PROPERTY, task);

  // 6. [QUAN TRỌNG] Thêm task vào hàng đợi (BullMQ)
  // 'process-job' là tên của job, worker sẽ lắng nghe tên này
  try {
    await taskQueue.add('process-job', {
      task: task, // Toàn bộ object task
      userId: userId, // ID của user để worker cập nhật lại settings
      accessToken: accessToken // Token để worker sử dụng
    }, {
      jobId: taskId
    });

    logger.info(`Đã thêm task ${task.taskId} vào hàng đợi.`);
    return task; // Trả về task (đã cập nhật status)

  } catch (queueError) {
    logger.error(`Lỗi khi thêm task vào hàng đợi: ${queueError.message}`);
    // (Bạn có thể implement logic để rollback status task về 'QUEUED' ở đây)
    throw new Error("Lỗi hệ thống khi xếp hàng tác vụ.");
  }
}


export async function getTaskParams(userId, taskId) {
  // 1. Tìm task trong bảng TaskMetric
  const task = await prisma.taskMetric.findUnique({
    where: { taskId: taskId },
    select: {
      inputParams: true, // Lấy cột JSON params
      userId: true       // Lấy userId để check quyền sở hữu
    }
  });

  // 2. Kiểm tra tồn tại và quyền sở hữu (Security Check)
  // Nếu không tìm thấy task HOẶC task đó không phải của user đang request -> Báo lỗi
  if (!task || task.userId !== userId) {
    throw new Error(`Không tìm thấy cấu hình cho Task ID: ${taskId}`);
  }

  // 3. Trả về dữ liệu
  // Vì cột inputParams là JSONB, Prisma sẽ tự động parse thành Object cho bạn
  // Nếu null (task cũ chưa migrate), trả về object rỗng để tránh crash
  return task.inputParams || {};
}


export async function getTaskStatus(userId, taskId) {
  // 1. Lấy thông tin Task từ bảng Metric
  const task = await prisma.taskMetric.findUnique({
    where: { taskId: taskId }
  });

  // Kiểm tra quyền sở hữu (Security)
  if (!task || task.userId !== userId) {
    throw new Error("Không tìm thấy Task ID.");
  }

  // 2. Lấy dòng log mới nhất (timestamp lớn nhất)
  const lastLog = await prisma.taskLog.findFirst({
    where: { taskId: taskId },
    orderBy: { timestamp: 'desc' }, // Sắp xếp giảm dần để lấy cái mới nhất
    select: { message: true }       // Chỉ lấy cột message cho nhẹ
  });

  // 3. Xác định message hiển thị
  // Nếu có log -> dùng log. Nếu không (task mới tạo chưa chạy) -> dùng default
  let displayMessage = lastLog ? lastLog.message : "Đang chờ xử lý...";

  if (task.status === 'COMPLETED') {
    displayMessage = `Hoàn tất! (Tổng cộng ${task.rowsWritten} dòng mới)`;
  }

  // 4. Trả về đúng format cũ để Frontend không bị lỗi
  return {
    taskId: task.taskId,
    status: task.status,
    progress: {
      message: displayMessage
    },
    // (Optional) Bạn có thể trả thêm các field hữu ích khác nếu muốn mở rộng sau này
    rowsWritten: task.rowsWritten,
    duration: task.durationMs
  };
}

async function stopTask(taskId) {
  // 1. Kiểm tra xem job có tồn tại trong queue không (Optional - để báo lỗi 404 cho chuẩn)
  const job = await taskQueue.getJob(taskId); // Lưu ý: taskId phải khớp jobId như đã bàn ở bài trước

  if (!job) {
    throw new Error('Job not found');
  }

  // 2. Cắm cờ dừng vào Redis
  await taskSignal.setStopSignal(taskId);

  // (Optional) Vẫn có thể gọi job.discard() nếu muốn BullMQ biết, 
  // nhưng không bắt buộc vì Worker sẽ tự throw lỗi.
  try { await job.discard(); } catch (e) { }

  return { message: 'Signal sent successfully' };
}

/**
 * Lấy danh sách log của một task. Admin có quyền xem mọi task.
 */
async function getTaskLogs(userId, taskId, isAdmin = false) {
  // 1. Kiểm tra tồn tại task
  const task = await prisma.taskMetric.findUnique({
    where: { taskId: taskId },
    select: { userId: true }
  });

  if (!task) {
    throw new Error("Không tìm thấy Task ID.");
  }

  // 2. Kiểm tra quyền sở hữu (Nếu không phải admin)
  if (!isAdmin && task.userId !== userId) {
    throw new Error("Bạn không có quyền xem log của task này.");
  }

  // 3. Lấy danh sách logs
  return await prisma.taskLog.findMany({
    where: { taskId: taskId },
    orderBy: { timestamp: 'asc' }
  });
}

// Export service
export const taskService = {
  getTaskHistory,
  deleteTaskHistory,
  initiateTask,
  executeTask,
  executeTaskSchedule,
  getTaskParams,
  getTaskStatus,
  getTaskLogs,
  stopTask
};