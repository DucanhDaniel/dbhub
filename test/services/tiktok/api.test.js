import request from 'supertest';
import { createApiServer } from '../../../src/api/server.js';
import prisma from '../../../src/db/client.js';
import { authService } from '../../../src/services/auth/auth.service.js';
import { initializeWorker, taskQueue, taskWorker } from '../../../src/core/jobQueue.js';
import logger from '../../../src/utils/logger.js';
import { TIKTOK_TEST_CASES, TEST_USER } from './testData.js';

const app = createApiServer();



describe('TIKTOK Module E2E Test Suite', () => {
  let token;
  let userId;

  // --- SETUP (Chạy 1 lần) ---
  beforeAll(async () => {

    // jest.spyOn(console, 'log').mockImplementation(() => {});
    // jest.spyOn(console, 'info').mockImplementation(() => {});


    initializeWorker();

    // Get or Create User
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
    } else {
      // Update settings mới nhất (token)
      await prisma.user.update({
        where: { id: user.id },
        data: { settings: TEST_USER.settings }
      });
    }
    userId = user.id;
    token = authService.generateAccessToken(user);
  });

  afterAll(async () => {
    if (userId) {
      await prisma.taskLog.deleteMany({ where: { userId } });
      await prisma.taskMetric.deleteMany({ where: { userId } });
    }
    await taskQueue.close();

    if (taskWorker) {
      await taskWorker.close();
    }

    await prisma.$disconnect();
  }, 30000);

  test.each(TIKTOK_TEST_CASES)('Should process report: $name', async (testCase) => {
    logger.info(`\n🧪 Đang test template: ${testCase.name}`);

    // 1. Initiate
    const initRes = await request(app)
      .post('/api/v1/task/initiate')
      .set('Authorization', `Bearer ${token}`)
      .send({
        taskType: testCase.taskType,
        description: `E2E Test: ${testCase.name}`,
        params: testCase.params
      });

    if (initRes.statusCode !== 201) console.error(initRes.body);
    expect(initRes.statusCode).toBe(201);
    const taskId = initRes.body.taskId;

    // 2. Execute
    const execRes = await request(app)
      .post('/api/v1/task/execute')
      .set('Authorization', `Bearer ${token}`)
      .send({});
    expect(execRes.statusCode).toBe(202);

    // 3. Poll Status
    let status = 'QUEUED';
    let attempts = 0;
    while (status !== 'COMPLETED' && status !== 'FAILED' && attempts < 90) { // max attempts lên 90
      attempts++;
      await new Promise(r => setTimeout(r, 2000));

      const statusRes = await request(app)
        .get('/api/v1/task/get/status')
        .query({ taskId })
        .set('Authorization', `Bearer ${token}`);

      status = statusRes.body.status;
      // logger.info(`   [${testCase.name}] Poll #${attempts}: ${status}`);
    }

    if (status === 'FAILED') {
      console.error(`❌ Task Failed: ${testCase.name}`);
      // (Tùy chọn) Gọi API lấy log chi tiết để debug
    }

    expect(status).toBe('COMPLETED');
    logger.info(`✅ Test Passed: ${testCase.name}`);

  }, 180000); // Timeout 3 phút cho mỗi test case 

});