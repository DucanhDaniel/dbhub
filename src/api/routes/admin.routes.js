import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { adminMiddleware } from '../middleware/admin.middleware.js';
import { 
    getSystemStats, 
    getUserUsage, 
    getAllUsers, 
    updateUser,
    getUserSchedules,
    updateSchedule,
    getUserMetrics
} from '../controllers/admin.controller.js';

const router = Router();

// Tất cả các route admin đều yêu cầu đăng nhập và có quyền ADMIN
router.use(authMiddleware);
router.use(adminMiddleware);

/**
 * [GET] Thống kê Dashboard
 */
router.get('/stats', getSystemStats);

/**
 * [GET] Thống kê sử dụng dữ liệu theo User
 */
router.get('/usage', getUserUsage);

/**
 * [GET] Danh sách Users
 */
router.get('/users', getAllUsers);

/**
 * [PATCH] Cập nhật User (role, email, etc.)
 */
router.patch('/users/:id', updateUser);

/**
 * [GET] Danh sách lịch (schedules) theo User
 */
router.get('/users/:userId/schedules', getUserSchedules);

/**
 * [PATCH] Cập nhật một schedule
 */
router.patch('/schedules/:id', updateSchedule);

/**
 * [GET] Danh sách metrics theo User
 */
router.get('/users/:userId/metrics', getUserMetrics);

export default router;
