import { Router } from 'express';
import userRoutes from './routes/user.routes.js';
import taskRoutes from './routes/task.routes.js';
import authRoutes from './routes/auth.routes.js'; 
import dataRoutes from './routes/data.routes.js';
import scheduleRoutes from './routes/schedule.routes.js';
import adminRoutes from './routes/admin.routes.js';
import { authMiddleware } from './middleware/auth.middleware.js'; 

const router = Router();

router.get('/health', (req, res) => res.status(200).json({ status: 'OK' }));

// 3. Gắn các route CÔNG KHAI (không cần đăng nhập)
router.use('/auth', authRoutes);

// 4. Gắn các route ĐƯỢC BẢO VỆ (phải có Access Token)
router.use('/users', authMiddleware, userRoutes);
router.use('/task', authMiddleware, taskRoutes);

router.use('/data', authMiddleware, dataRoutes);

router.use('/schedules', authMiddleware, scheduleRoutes);

// 5. Gắn các route ADMIN
router.use('/admin', adminRoutes);

export default router;