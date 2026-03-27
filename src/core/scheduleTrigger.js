import logger from '../utils/logger.js';
import { taskService } from '../services/task/task.service.js';
import prisma from '../db/client.js';
import { subDays, addDays, format, isAfter, parseISO } from 'date-fns';


export const processScheduleTrigger = async (job) => {
  const { scheduleId, userId } = job.data;

  try {
    const schedule = await prisma.taskSchedule.findUnique({
      where: { id: scheduleId }
    });

    if (!schedule || !schedule.isActive) return;

    const currentParams = schedule.taskData.params || {};
    const today = new Date();
    const todayStr = format(today, 'yyyy-MM-dd');
    const yesterdayStr = format(subDays(today, 1), 'yyyy-MM-dd');

    // 1. Lấy "Con trỏ" từ DB (Ngày dự kiến bắt đầu chạy)
    // Nếu DB chưa có, mặc định là Yesterday
    const cursorDateStr = currentParams.startDate || yesterdayStr;
    const cursorDate = parseISO(cursorDateStr);

    // Kiểm tra nếu con trỏ đang ở tương lai thì dừng
    if (isAfter(cursorDate, today)) {
      logger.info(`[Schedule ${scheduleId}] Đã cập nhật đến hiện tại. Chờ đến kỳ tiếp theo.`);
      return;
    }

    let runStartDateStr;
    let runEndDateStr;

    const isDailyOrFullData =
      currentParams.templateName?.includes("Daily") ||
      currentParams.templateName === "Báo cáo đơn hàng chi tiết (Full Data)";

    if (isDailyOrFullData) {
      /**
       * LOGIC DAILY: 
       * Start = Min(Cursor, Today - 7 ngày) -> Đảm bảo luôn cover ít nhất 7 ngày hoặc lâu hơn nếu bị sót.
       * End = Today
       */
      const sevenDaysAgo = subDays(today, 7);
      // Nếu cursor cũ còn xa hơn cả 7 ngày trước, ưu tiên lấy từ cursor để không mất data
      const finalStartObj = isAfter(sevenDaysAgo, cursorDate) ? cursorDate : sevenDaysAgo;

      runStartDateStr = format(finalStartObj, 'yyyy-MM-dd');
      runEndDateStr = todayStr;

      logger.info(`[Schedule ${scheduleId}] Chạy Template Daily: ${runStartDateStr} -> ${runEndDateStr}`);
    } else {
      /**
       * LOGIC KHÁC:
       * Start = Cursor trong DB
       * End = Yesterday
       */
      runStartDateStr = cursorDateStr;
      runEndDateStr = yesterdayStr;

      // Nếu Cursor chính là hôm nay (nghĩa là hôm qua đã chạy xong rồi)
      if (isAfter(cursorDate, parseISO(yesterdayStr))) {
        logger.info(`[Schedule ${scheduleId}]: Dữ liệu đã cập nhật xong ngày hôm qua.`);
        return;
      }

      logger.info(`[Schedule ${scheduleId}] Chạy bù: ${runStartDateStr} -> ${runEndDateStr}`);
    }

    // 2. Gửi Task đi thực thi
    const runtimeTaskData = {
      ...schedule.taskData,
      params: { ...currentParams, startDate: runStartDateStr, endDate: runEndDateStr },
      runType: "SCHEDULED",
      description: `[Auto] ${schedule.name} (${runStartDateStr} -> ${runEndDateStr})`,
      scheduleId: schedule.id
    };

    const newTask = await taskService.initiateTask(userId, runtimeTaskData);

    if (newTask?.taskId) {
      await taskService.executeTaskSchedule(userId, newTask);

      // 3. CẬP NHẬT CON TRỎ MỚI = Ngày kết thúc vừa rồi + 1
      // const nextStartDateStr = format(addDays(parseISO(runEndDateStr), 1), 'yyyy-MM-dd');
      const nextCursorStr = todayStr; // con trỏ mới là ngày hôm nay

      await prisma.taskSchedule.update({
        where: { id: scheduleId },
        data: {
          taskData: {
            ...schedule.taskData,
            params: { ...currentParams, startDate: nextCursorStr }
          }
        }
      });

      logger.info(`[Schedule ${scheduleId}] ✅ Cập nhật con trỏ DB lên: ${nextCursorStr}`);
    }

  } catch (error) {
    logger.error(`[Schedule ${scheduleId}] ❌ Lỗi: ${error.message}`);
  }
};