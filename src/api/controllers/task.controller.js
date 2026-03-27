import { taskService } from '../../services/task/task.service.js';
import logger from '../../utils/logger.js';

/**
 * [GET] /tasks/history
 * Lấy lịch sử task của user đang đăng nhập
 */
export const handleGetTaskHistory = async (req, res, next) => {
  try {
    // Lấy userId từ token (đã được authMiddlewarexác thực)
    const { userId } = req.user; 
    
    const history = await taskService.getTaskHistory(userId);
    
    // Trả về mảng history (có thể là mảng rỗng)
    res.status(200).json(history); 

  } catch (error) {
    logger.error('Lỗi khi lấy lịch sử task:', error);
    next(error);
  }
};

/**
 * [DELETE] /tasks/history
 * Xóa lịch sử task của user đang đăng nhập
 */
export const handleDeleteTaskHistory = async (req, res, next) => {
  try {
    // Lấy userId từ token
    const { userId } = req.user;

    const message = await taskService.deleteTaskHistory(userId);
    
    res.status(200).json({ success: true, message: message });

  } catch (error) {
    logger.error('Lỗi khi xóa lịch sử task:', error);
    next(error);
  }
};

export const handleInitiateTask = async (req, res, next) => {
  try {
    // Lấy userId từ token (do authMiddleware thêm vào)
    const { userId } = req.user; 
    
    // Lấy data từ body (đã được validatorxác thực)
    const taskData = req.body; 

    const newTask = await taskService.initiateTask(userId, taskData);

    // 201 Created là status code phù hợp cho việc tạo mới
    res.status(201).json(newTask); 

  } catch (error) {
    logger.error('Lỗi khi khởi tạo task:', error);
    next(error);
  }
};

export const handleExecuteTask = async (req, res, next) => {
  try {
    // 1. Lấy userId từ token (do authMiddleware thêm vào)
    const { userId } = req.user;
    
    // 2. Không cần lấy taskId từ params nữa
    const startedTask = await taskService.executeTask(userId); // <-- Chỉ cần userId

    // 202 Accepted: Yêu cầu đã được chấp nhận và đang được xử lý nền.
    res.status(202).json({ 
      success: true, 
      message: "Task đã được chấp nhận và đang xử lý.",
      task: startedTask 
    });

  } catch (error) {
    logger.error(`Lỗi khi thực thi current task:`, error);
    // 400 Bad Request: Lỗi do người dùng (ví dụ: gọi execute khi không có task)
    res.status(400).json({ success: false, message: error.message });
  }
};

export const handleGetTaskParams = async (req, res, next) => {
  try {
    const { userId } = req.user;
    const { taskId } = req.query;

    const params = await taskService.getTaskParams(userId, taskId);

    // Trả về object params
    res.status(200).json(params);

  } catch (error) {
    logger.error(`Lỗi khi lấy task params cho ${req.query.taskId}:`, error);
    // Xử lý lỗi "Không tìm thấy"
    if (error.message.includes("Không tìm thấy")) {
      return res.status(404).json({ success: false, message: error.message });
    }
    next(error);
  }
};

export const handleGetTaskStatusByQuery = async (req, res, next) => {
  try {
    // Lấy userId từ token
    const { userId } = req.user;
    // Lấy taskId từ query thay vì params
    const { taskId } = req.query; 

    const taskStatus = await taskService.getTaskStatus(userId, taskId);

    res.status(200).json(taskStatus);

  } catch (error) {
    logger.error(`Lỗi khi lấy status task ${req.query.taskId}:`, error);
    // Xử lý lỗi "Không tìm thấy"
    if (error.message.includes("Không tìm thấy")) {
      return res.status(404).json({ success: false, message: error.message });
    }
    next(error);
  }
};

export const handleStopTask = async (req, res, next) => {
  try {
    // 1. Lấy userId từ token (đảm bảo user chỉ stop được task của chính mình) -> chưa implement
    const { userId } = req.user;

    // 2. Lấy taskId. 
    // Lưu ý: Route của bạn phải định nghĩa là /:taskId/stop thì mới dùng req.params
    // Nếu bạn gửi taskId trong body, hãy đổi thành req.body.taskId
    const { taskId } = req.params;

    if (!taskId) {
        return res.status(400).json({ success: false, message: "Thiếu taskId." });
    }

    // 3. Gọi service
    const result = await taskService.stopTask(taskId);

    // 4. Trả về kết quả thành công
    res.status(200).json({
      success: true,
      message: result.message
    });

  } catch (error) {
    logger.error(`Lỗi khi dừng task ${req.params.taskId}:`, error);

    // Xử lý các lỗi cụ thể từ Service ném ra
    if (error.message.includes('not found') || error.message.includes('Không tìm thấy')) {
        return res.status(404).json({ success: false, message: error.message });
    }

    if (error.message.includes('cannot stop') || error.message.includes('finished')) {
        return res.status(400).json({ success: false, message: error.message }); // Lỗi logic (task xong rồi thì ko dừng đc)
    }

    next(error);
  }
};

/**
 * [GET] /api/v1/task/logs/:taskId
 * Lấy danh sách logs của task. Admin xem được tất cả, User chỉ xem được của chính mình.
 */
export const handleGetTaskLogs = async (req, res, next) => {
  try {
    const { userId, role } = req.user;
    const { taskId } = req.params;
    const isAdmin = role === 'ADMIN';

    const logs = await taskService.getTaskLogs(userId, taskId, isAdmin);

    res.status(200).json(logs);

  } catch (error) {
    logger.error(`Lỗi khi lấy task logs cho ${req.params.taskId}:`, error);
    if (error.message.includes("Không tìm thấy") || error.message.includes("không có quyền")) {
      return res.status(error.message.includes("Không tìm thấy") ? 404 : 403).json({ 
        success: false, 
        message: error.message 
      });
    }
    next(error);
  }
};