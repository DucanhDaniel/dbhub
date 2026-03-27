import prisma from '../../db/client.js';
import { usageService } from '../../services/admin/usage.service.js';

/**
 * Lấy thống kê Dashboard
 */
export const getSystemStats = async (req, res, next) => {
  try {
    const userCount = await prisma.user.count();
    const activeSchedules = await prisma.taskSchedule.count({ where: { isActive: true } });
    const totalExecutions = await prisma.taskMetric.count();
    const dbSize = await usageService.getDatabaseSize();

    res.json({
      success: true,
      data: {
        userCount,
        activeSchedules,
        totalExecutions,
        dbSize
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Lấy danh sách sử dụng dung lượng theo User
 */
export const getUserUsage = async (req, res, next) => {
  try {
    const usage = await usageService.getUserStorageUsage();
    res.json({
      success: true,
      data: usage
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Quản lý Users
 */
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        settings: true
      }
    });
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

/**
 * Lấy danh sách lịch (schedules) của một User
 */
export const getUserSchedules = async (req, res, next) => {
  try {
    const { userId } = req.params;

    // Kiểm tra user có tồn tại không (optional but good for UX)
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, username: true }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User không tồn tại'
      });
    }

    const schedules = await prisma.taskSchedule.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      success: true,
      data: schedules
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Cập nhật một schedule (quyền Admin)
 */
export const updateSchedule = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, taskData, cronExpression, timezone, isActive } = req.body;

    const updated = await prisma.taskSchedule.update({
      where: { id },
      data: {
        name,
        taskData,
        cronExpression,
        timezone,
        isActive
      }
    });

    res.json({
      success: true,
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Lấy danh sách metrics của một User (quyền Admin)
 */
export const getUserMetrics = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { skip = 0, take = 50 } = req.query;

    const metrics = await prisma.taskMetric.findMany({
      where: { userId },
      skip: Number(skip),
      take: Number(take),
      orderBy: { createdAt: 'desc' },
      include: {
        schedule: {
          select: { name: true }
        }
      }
    });

    res.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role, email, phone, settings } = req.body;

    const updated = await prisma.user.update({
      where: { id },
      data: { role, email, phone, settings }
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};
