import { dataService } from '../../services/data/data.service.js';
import logger from '../../utils/logger.js';


/**
 * [GET] /data/query
 * Lấy dữ liệu báo cáo
 */
export const handleQueryData = async (req, res, next) => {
  try {
    // Lấy userId từ token 
    const { userId } = req.user;
    
    // Lấy các tham số từ query 
    const queryOptions = req.query;

    const result = await dataService.queryData(userId, queryOptions);

    res.status(200).json(result);

  } catch (error) {
    logger.error('Lỗi trong handleQueryData:', error);
    next(error);
  }
};

export const handleDeleteData = async (req, res, next) => {
  try {
    // Lấy userId từ token 
    const { userId } = req.user;
    
    // Lấy sheetName và pkIds từ body
    const { sheetName, pkIds } = req.body;

    // Validate input
    if (!sheetName) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu tham số sheetName',
      });
    }

    if (!pkIds || !Array.isArray(pkIds) || pkIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'pkIds phải là một mảng không rỗng',
      });
    }

    // Gọi service để xóa dữ liệu
    const result = await dataService.deleteData(
      userId,
      sheetName,
      pkIds,
    );

    res.status(200).json(result);

  } catch (error) {
    logger.error('Lỗi trong handleDeleteData:', error);
    
    // Xử lý các lỗi cụ thể
    if (
      error.message === 'Danh sách ID không hợp lệ hoặc rỗng' ||
      error.message === 'Không tìm thấy bản ghi nào' ||
      error.message.includes('không hợp lệ')
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    
    next(error);
  }
};

export const handleTruncateData = async (req, res, next) => {
  try {
    // Lấy userId từ token 
    const { userId } = req.user;
    
    // Lấy sheetName từ body
    const { sheetName } = req.body;

    // Validate input
    if (!sheetName) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu tham số sheetName',
      });
    }

    // Gọi service để xóa toàn bộ dữ liệu
    const result = await dataService.truncateData(
      userId,
      sheetName,
    );

    res.status(200).json(result);

  } catch (error) {
    logger.error('Lỗi trong handleTruncateData:', error);
    
    // Xử lý các lỗi cụ thể
    if (error.message.includes('không hợp lệ')) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    
    next(error);
  }
};