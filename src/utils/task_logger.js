import prisma from '../db/client.js';
import logger from './logger.js';
import { userPropertiesService } from '../services/user/properties.js'; 
import { PrismaLogSink } from './sinks/prisma.sink.js';
import { MongoLogSink } from './sinks/mongo.sink.js';

const FLUSH_INTERVAL_MS = 5000;      // Ghi xuống DB mỗi 5 giây
const BUFFER_SIZE = 100;             // Hoặc ghi khi gom đủ 100 dòng log
const STATUS_UPDATE_THROTTLE = 2000; // Cập nhật trạng thái task (UI) tối đa 1 lần/2 giây

/**
 * TaskLogger - Quản lý việc ghi log của task tới nhiều sink khác nhau (SQL, MongoDB)
 * và cập nhật trạng thái tiến độ lên UI.
 */
export class TaskLogger {
  /**
   * @param {string} userId 
   * @param {string} taskId 
   * @param {string} moduleName - Tên module (ví dụ 'facebook', 'tiktok') để phân loại log trong MongoDB
   */
  constructor(userId, taskId, moduleName = 'general') {
    this.userId = userId;
    this.taskId = taskId;
    this.moduleName = moduleName;
    
    this.logBuffer = [];
    this.flushTimer = null;

    this.lastStatusUpdate = 0;
    this.pendingStatusMessage = null;

    // Khởi tạo các sinks
    this.sinks = [
      new PrismaLogSink() // Luôn giữ Prisma (SQL) là sink mặc định
    ];

    // Chỉ thêm MongoDB sink nếu đã cấu hình URI
    if (process.env.MONGODB_LOG_URI) {
      this.sinks.push(new MongoLogSink(this.moduleName));
      logger.info(`[TaskLogger] MongoDB sink đã được kích hoạt cho collection: task_log_${this.moduleName.toLowerCase()}`);
    }
  }

  info(message) {
    this._handleLog('INFO', message);
  }

  warn(message) {
    this._handleLog('WARN', message);
  }

  error(message) {
    this._handleLog('ERROR', message);
  }

  /**
   * Special log for API usage/metadata (only stored in schema-less sinks like MongoDB)
   * @param {Object} summary - API usage data
   * @param {string} message - Optional message
   */
  logApiUsage(summary, message = "API Summary Recorded") {
    this._handleLog('API_USAGE', message, summary);
  }

  /**
   * Logic xử lý: Console + Buffer + Throttle Update
   */
  _handleLog(level, message, metadata = null) {
    // 1. Console Log ngay lập tức (để debug realtime trên server)
    if (level === 'INFO') logger.info(`[Task ${this.taskId}] ${message}`);
    else if (level === 'WARN') logger.warn(`[Task ${this.taskId}] ${message}`);
    else if (level === 'ERROR') logger.error(`[Task ${this.taskId}] ${message}`);
    else if (level === 'API_USAGE') logger.info(`[Task ${this.taskId}] [API_USAGE] ${message}`);

    // 2. Đẩy vào Buffer
    const logEntry = {
      taskId: this.taskId,
      level: level,
      message: message,
      timestamp: new Date(),
      userId: this.userId
    };

    // Attach metadata if provided (for sinks that support it like MongoDB)
    if (metadata) {
      logEntry.metadata = metadata;
    }

    this.logBuffer.push(logEntry);

    // Logic xả buffer (Flush)
    if (this.logBuffer.length >= BUFFER_SIZE) {
      this.flush(); // Đầy thì ghi ngay
    } else if (!this.flushTimer) {
      // Chưa đầy thì hẹn giờ ghi
      this.flushTimer = setTimeout(() => this.flush(), FLUSH_INTERVAL_MS);
    }

    // 3. Cập nhật Status Message (cho UI xem tiến độ)
    this.pendingStatusMessage = message;
    const now = Date.now();
    // Chỉ gọi DB cập nhật status nếu đã qua thời gian throttle
    if (now - this.lastStatusUpdate > STATUS_UPDATE_THROTTLE) {
      this.pendingStatusPromise = this._updateTaskStatusInDb(message);
      this.lastStatusUpdate = now;
    }
  }

  /**
   * Ghi Buffer xuống tất cả các sinks (Bulk Insert)
   */
  async flush() {
    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }

    if (this.logBuffer.length === 0) return;

    // Cắt mảng để ghi, reset buffer ngay lập tức
    const logsToWrite = [...this.logBuffer];
    this.logBuffer = [];

    // Ghi logs đồng thời tới tất cả các sinks (parallel)
    await Promise.all(this.sinks.map(sink => {
      return sink.flush(logsToWrite).catch(err => {
        console.error(`❌ [TaskLogger] Lỗi sink ${sink.name}:`, err.message);
      });
    }));
  }

  /**
   * Cập nhật message vào cột settings của User
   * (Hàm này đã được throttle để không gọi quá nhiều)
   */
  async _updateTaskStatusInDb(message) {
    try {
      const currentTask = await userPropertiesService.getUserSetting(
        this.userId,
        "TASK_MANAGER_CURRENT_TASK"
      );

      if (currentTask && currentTask.taskId === this.taskId) {
        currentTask.progress.message = message;

        await userPropertiesService.setUserSetting(
          this.userId,
          "TASK_MANAGER_CURRENT_TASK",
          currentTask
        );
      }
    } catch (e) {
      console.error("⚠️ [TaskLogger] Lỗi cập nhật status message:", e.message);
    }
  }

  /**
   * [QUAN TRỌNG] Gọi hàm này khi Task kết thúc hoặc Worker shutdown
   * để đảm bảo mọi log còn sót được ghi xuống DB.
   */
  async close() {
    // Chờ status update đang dở (nếu có)
    if (this.pendingStatusPromise) {
      await this.pendingStatusPromise;
    }

    // Ghi nốt log còn trong buffer
    await this.flush();
    
    // Ghi nốt status message cuối cùng (thường là "Hoàn tất" hoặc "Lỗi")
    if (this.pendingStatusMessage) {
      await this._updateTaskStatusInDb(this.pendingStatusMessage);
    }

    // Đóng tất cả các sinks
    await Promise.all(this.sinks.map(sink => sink.close && sink.close()));
  }
}