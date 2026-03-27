import request from 'supertest';
import { createApiServer } from '../../../src/api/server.js';
import prisma from '../../../src/db/client.js';
import { authService } from '../../../src/services/auth/auth.service.js';
import { initializeWorker, taskQueue } from '../../../src/core/jobQueue.js';
import logger from '../../../src/utils/logger.js';
import { FACEBOOK_V2_TEST_CASES, TEST_USER } from '../facebook_v2/testData.js';
import { subDays, format } from 'date-fns';

const app = createApiServer();

describe('Facebook Schedule Execution Flow (E2E)', () => {
    let token;
    let userId;
    let worker;

    beforeAll(async () => {
        // 0. Clean Queue
        await taskQueue.obliterate({ force: true });

        // 1. Khởi động Worker 
        worker = initializeWorker();

        // 2. Setup User & Token
        let user = await prisma.user.findUnique({ where: { email: TEST_USER.email } });
        if (!user) {
            user = await prisma.user.create({
                data: {
                    username: TEST_USER.username,
                    email: TEST_USER.email,
                    password: await authService.hashPassword(TEST_USER.password),
                    settings: TEST_USER.settings
                }
            });
        }
        userId = user.id;
        token = authService.generateAccessToken(user);
    });

    beforeEach(async () => {
        // Clear Queue before each test (use drain/clean instead of obliterate when worker is running)
        await taskQueue.drain(true);
        await taskQueue.clean(0, 0, 'completed');
        await taskQueue.clean(0, 0, 'failed');
        await taskQueue.clean(0, 0, 'delayed');

        // Clear previous schedule data for this user
        if (userId) {
            await prisma.taskLog.deleteMany({ where: { userId } });
            await prisma.taskMetric.deleteMany({ where: { userId } });
            await prisma.taskSchedule.deleteMany({ where: { userId } });
        }
        console.log(`[${new Date().toISOString()}] Cleaned up queue and previous schedules.`);
    });

    afterAll(async () => {
        if (userId) {
            // Don't delete metrics here, it causes race conditions with the worker update
            // await prisma.taskLog.deleteMany({ where: { userId } });
            // await prisma.taskMetric.deleteMany({ where: { userId } });
            // await prisma.taskSchedule.deleteMany({ where: { userId } });
        }

        await taskQueue.close();
        if (worker) await worker.close();
        await prisma.$disconnect();
    }, 30000);

    test.each(FACEBOOK_V2_TEST_CASES.slice(0, 2))('Should create a schedule and verify it triggers a COMPLETED task: $name', async (testCase) => {
        const scheduleName = `Auto Test ${testCase.name} ${Date.now()}`;

        console.log(`[${new Date().toISOString()}] Creating schedule for: ${testCase.name}`);

        const todayObj = new Date();
        const yesterdayStr = format(subDays(todayObj, 1), 'yyyy-MM-dd');
        const todayStr = format(todayObj, 'yyyy-MM-dd');

        const params = {
            ...testCase.params,
            startDate: yesterdayStr, // Gán là hôm qua
            endDate: todayStr        // Gán là hôm nay (để lấy dữ liệu từ hôm qua đến hết hôm nay)
        };

        const createRes = await request(app)
            .post('/api/v1/schedules')
            .set('Authorization', `Bearer ${token}`)
            .send({
                name: scheduleName,
                cronExpression: "* * * * *", // Every minute
                timezone: "Asia/Ho_Chi_Minh",
                taskData: {
                    taskType: testCase.taskType,
                    params: params
                }
            });

        expect(createRes.statusCode).toBe(201);
        const scheduleId = createRes.body.id;
        console.log("Schedule Created ID:", scheduleId);

        // Đợi trigger (Tối đa 70s)
        let triggeredTask = null;
        const maxRetries = 14; // 14 lần x 5s = 70s
        console.log("⏳ Waiting for Scheduler trigger (Max 70s)...");

        for (let i = 0; i < maxRetries; i++) {
            await new Promise(r => setTimeout(r, 5000));
            const metrics = await prisma.taskMetric.findMany({
                where: { userId: userId, scheduleId: scheduleId },
                orderBy: { createdAt: 'desc' }
            });

            if (metrics.length > 0) {
                triggeredTask = metrics[0];
                console.log(`[${new Date().toISOString()}] ✅ Found Task! ID: ${triggeredTask.taskId}`);
                break;
            } else {
                process.stdout.write(".");
            }
        }

        expect(triggeredTask).toBeDefined();
        expect(triggeredTask).not.toBeNull();
        const taskId = triggeredTask.taskId;

        // Đợi trạng thái COMPLETED (Tối đa thêm 120s)
        console.log(`⏳ Polling Task ${taskId} status (Max 120s)...`);
        let status = triggeredTask.status;
        let pollAttempts = 0;
        while (status !== 'COMPLETED' && status !== 'FAILED' && pollAttempts < 24) {
            pollAttempts++;
            await new Promise(r => setTimeout(r, 5000));
            const statusRes = await request(app)
                .get('/api/v1/task/get/status')
                .query({ taskId })
                .set('Authorization', `Bearer ${token}`);
            status = statusRes.body.status;
            console.log(`   [${testCase.name}] Status: ${status}`);
        }

        if (status === 'FAILED') {
            console.error(`❌ Schedule Task Failed: ${testCase.name}`);
        }

        expect(status).toBe('COMPLETED');
        console.log(`✅ Schedule Flow Passed: ${testCase.name}`);

    }, 300000);

});
