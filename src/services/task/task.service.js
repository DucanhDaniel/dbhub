import prisma from '../../db/client.js';
import logger from '../../utils/logger.js';
import { randomUUID } from 'crypto';
import { taskSignal } from '../../utils/taskSignal.js';
import { taskQueue } from '../../core/jobQueue.js';

const CURRENT_TASK_PROPERTY = "TASK_MANAGER_CURRENT_TASK";
const TASK_HISTORY_PROPERTY = "TASK_MANAGER_HISTORY";
const TASK_PARAMS_PREFIX = "TASK_PARAMS_";
const MAX_HISTORY_ENTRIES = 20;

/**
 * Lấy lịch sử task của một user
 * @param {string} userId - ID của user (từ token)
 */
// async function getTaskHistory(userId) {
//   const user = await prisma.user.findUnique({
//     where: { id: userId },
//     select: { settings: true }
//   });

//   if (!user || !user.settings) {
//     return []; // Trả về mảng rỗng nếu không có settings
//   }

//   // Trả về giá trị của key, hoặc mảng rỗng nếu key không tồn tại
//   return user.settings[TASK_HISTORY_PROPERTY] || [];
// }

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
      take: 20 // Giới hạn 20 task gần nhất để tối ưu hiệu năng
    });

    // 2. Map dữ liệu DB sang format JSON cũ để Frontend hiểu
    const history = metrics.map(metric => {
      // Tái tạo lại trường "message" dựa trên status và rowsWritten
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
        message = "Thất bại"; // Hoặc lấy chi tiết nếu bạn có cột lưu error message riêng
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


// async function deleteTaskHistory(userId) {
//   // 1. Lấy settings hiện tại
//   const user = await prisma.user.findUnique({
//     where: { id: userId },
//     select: { settings: true }
//   });

//   const currentSettings = user?.settings || {};

//   // 2. Kiểm tra xem key có tồn tại không
//   if (!currentSettings[TASK_HISTORY_PROPERTY]) {
//     logger.warn(`User ${userId} đã xóa lịch sử (không có gì để xóa).`);
//     return "Lịch sử đã trống.";
//   }

//   // 3. Xóa key khỏi object
//   delete currentSettings[TASK_HISTORY_PROPERTY];

//   // 4. Cập nhật lại settings
//   await prisma.user.update({
//     where: { id: userId },
//     data: { settings: currentSettings }
//   });

//   logger.info(`Đã xóa lịch sử task cho user ${userId}`);
//   return "Đã xóa lịch sử thành công.";
// }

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

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { settings: true }
  });
  const currentSettings = user?.settings || {};

  // 1. Cập nhật History (Giữ nguyên)
  // const currentHistory = currentSettings[TASK_HISTORY_PROPERTY] || [];
  // const newHistoryEntry = {
  //   taskId: taskId,
  //   timestamp: createdAt,
  //   description: description,
  //   runType: runType,
  //   status: "QUEUED",
  //   message: "Đang chờ xử lý...",
  // };
  
  // currentHistory.unshift(newHistoryEntry);
  
  // // Nếu history quá dài, cắt bớt
  // if (currentHistory.length > MAX_HISTORY_ENTRIES) {
  //   currentHistory.pop(); 
  // }

  // 2. [LOGIC MỚI] Dọn dẹp các key TASK_PARAMS cũ
  // Lấy danh sách tất cả taskId đang có trong history (bao gồm cả cái mới)
  // const validTaskIds = new Set(currentHistory.map(h => h.taskId));
  
  // Tạo một object settings mới để cập nhật
  const nextSettings = { ...currentSettings };

  // Duyệt qua tất cả key trong settings hiện tại
  // Object.keys(nextSettings).forEach(key => {
  //   // Nếu key là một TASK_PARAM (bắt đầu bằng prefix)
  //   if (key.startsWith(TASK_PARAMS_PREFIX)) {
  //     // Trích xuất taskId từ key (ví dụ: TASK_PARAMS_123abc -> 123abc)
  //     const existingTaskId = key.replace(TASK_PARAMS_PREFIX, '');
      
  //     // Nếu taskId này KHÔNG còn nằm trong danh sách lịch sử hợp lệ
  //     if (!validTaskIds.has(existingTaskId)) {
  //       delete nextSettings[key]; // Xóa nó đi
  //       logger.info(`Đã dọn dẹp params cũ cho task ${existingTaskId}`);
  //     }
  //   }
  // });

  // 3. Thêm các giá trị mới vào nextSettings
  nextSettings[CURRENT_TASK_PROPERTY] = newTask;
  
  // nextSettings[TASK_HISTORY_PROPERTY] = currentHistory;
  
  // const taskParamsToSave = {
  //   createdAt: createdAt,
  //   taskType: taskType,
  //   ...params,
  // };
  
  // nextSettings[TASK_PARAMS_PREFIX + taskId] = taskParamsToSave;

  // 4. Lưu lại vào DB
  await prisma.user.update({
    where: { id: userId },
    data: { settings: nextSettings }
  });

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

  let accessToken;
  if (task.taskType.startsWith("FACEBOOK")) {
    accessToken = currentSettings["FACEBOOK_ACCESS_TOKEN"]; 
  } else if (task.taskType.startsWith("TIKTOK")) {
    accessToken = currentSettings["TIKTOK_ACCESS_TOKEN"]; 
  } else if (task.taskType.startsWith("POSCAKE")) {
    accessToken = currentSettings["POSCAKE_ACCESS_TOKEN"];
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

let accessToken;
  if (task.taskType.startsWith("FACEBOOK")) {
    accessToken = currentSettings["FACEBOOK_ACCESS_TOKEN"]; 
  } else if (task.taskType.startsWith("TIKTOK")) {
    accessToken = currentSettings["TIKTOK_ACCESS_TOKEN"]; 
  } else if (task.taskType.startsWith("POSCAKE")) {
    accessToken = currentSettings["POSCAKE_ACCESS_TOKEN"];
  }
  
  if (!accessToken) {
    throw new Error(`Không tìm thấy Access Token cho ${task.taskType}`);
  }

  // 5. Cập nhật trạng thái task (vẫn giống như cũ)
  task.status = "RUNNING";
  task.progress.message = "Đã gửi đến hàng đợi xử lý...";
  
  const updatedSettings = { ...currentSettings, [CURRENT_TASK_PROPERTY]: task };
  
  await prisma.user.update({
    where: { id: userId },
    data: { settings: updatedSettings }
  });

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

// async function getTaskParams(userId, taskId) {
//   // 1. Lấy settings
//   const user = await prisma.user.findUnique({
//     where: { id: userId },
//     select: { settings: true }
//   });
//   const settings = user?.settings || {};

//   // 2. Xây dựng key và lấy dữ liệu
//   const key = TASK_PARAMS_PREFIX + taskId;
//   const paramsData = settings[key];

//   // 3. Xử lý
//   if (!paramsData) {
//     // Ném lỗi 404 để controller bắt
//     throw new Error(`Không tìm thấy cấu hình cho Task ID: ${taskId}`);
//   }
  
//   // Dữ liệu đã là JSON, chỉ cần trả về
//   return paramsData;
// }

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

// async function getTaskStatus(userId, taskId) {
//   const user = await prisma.user.findUnique({
//     where: { id: userId },
//     select: { settings: true }
//   });
//   const settings = user?.settings || {};

//   // 1. Kiểm tra task đang chạy (CURRENT_TASK)
//   const currentTask = settings[CURRENT_TASK_PROPERTY];
//   if (currentTask && currentTask.taskId === taskId) {
//     // Trả về task đang chạy (với progress, message, v.v.)
//     return currentTask; 
//   }

//   // 2. Nếu không, kiểm tra trong lịch sử (HISTORY)
//   const history = settings[TASK_HISTORY_PROPERTY] || [];
//   const historyEntry = history.find(h => h.taskId === taskId);
  
//   if (historyEntry) {
//     // Trả về một object "giả-task" từ lịch sử
//     return {
//       taskId: taskId,
//       status: historyEntry.status,
//       progress: { message: historyEntry.message },
//     };
//   }

//   // 3. Nếu không tìm thấy ở đâu cả
//   throw new Error("Không tìm thấy Task ID.");
// }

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
    try { await job.discard(); } catch (e) {}

    return { message: 'Signal sent successfully' };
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
  stopTask
};