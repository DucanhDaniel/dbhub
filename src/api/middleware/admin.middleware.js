/**
 * Middleware kiểm tra quyền truy cập Admin
 */
export const adminMiddleware = (req, res, next) => {
  const user = req.user;

  if (!user || user.role !== 'ADMIN') {
    return res.status(403).json({ 
      success: false, 
      message: 'Bạn không có quyền truy cập tính năng này. Yêu cầu quyền ADMIN.' 
    });
  }

  next();
};
