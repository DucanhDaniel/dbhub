import request from 'supertest';
import { createApiServer } from '../../../src/api/server.js';
import prisma from '../../../src/db/client.js';
import { authService } from '../../../src/services/auth/auth.service.js';
import { initializeWorker, taskQueue, taskWorker } from '../../../src/core/jobQueue.js';
import { FACEBOOK_V2_TEST_CASES, TEST_USER } from './testData.js';
import logger from '../../../src/utils/logger.js';
import fs from 'fs';
import path from 'path';

const app = createApiServer();

// Setup Logging to file
const logDir = path.join(process.cwd(), 'data', 'test_logs');
const logFile = path.join(logDir, 'facebook');

if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
}

const writeLog = (msg) => {
    const timestamp = new Date().toISOString();
    fs.appendFileSync(logFile, `[${timestamp}] ${msg}\n`);
};

describe('Facebook V2 Module E2E Test Suite', () => {
    let token;
    let userId;

    beforeAll(async () => {
        // Clear old logs
        fs.writeFileSync(logFile, `--- TEST RUN START: ${new Date().toISOString()} ---\n`);

        initializeWorker();

        let user = await prisma.user.findUnique({ where: { email: TEST_USER.email } });
        if (!user) {
            user = await prisma.user.create({
                data: {
                    username: TEST_USER.username,
                    email: TEST_USER.email,
                    password: await authService.hashPassword(TEST_USER.password),
                    settings: TEST_USER.settings,
                },
            });
        } else {
            await prisma.user.update({
                where: { id: user.id },
                data: { settings: TEST_USER.settings },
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
        if (taskWorker) await taskWorker.close();
        await prisma.$disconnect();
    }, 30000);

    test.each(FACEBOOK_V2_TEST_CASES)('Should process report: $name', async (testCase) => {
        const testStartMsg = `\n🧪 Đang test template: ${testCase.name}`;
        logger.info(testStartMsg);
        writeLog(testStartMsg);

        // 1. Initiate task
        const initRes = await request(app)
            .post('/api/v1/task/initiate')
            .set('Authorization', `Bearer ${token}`)
            .send({
                taskType: testCase.taskType,
                description: `E2E Test V2: ${testCase.name}`,
                params: testCase.params,
            });

        if (initRes.statusCode !== 201) {
            const errMsg = `❌ Task Initiation Failed: ${JSON.stringify(initRes.body)}`;
            console.error(initRes.body);
            writeLog(errMsg);
        }
        expect(initRes.statusCode).toBe(201);
        const taskId = initRes.body.taskId;
        writeLog(`   -> Task ID: ${taskId}`);

        // 2. Execute
        const execRes = await request(app)
            .post('/api/v1/task/execute')
            .set('Authorization', `Bearer ${token}`)
            .send({});
        expect(execRes.statusCode).toBe(202);

        // 3. Poll Status (max 60s)
        let status = 'QUEUED';
        let attempts = 0;
        while (status !== 'COMPLETED' && status !== 'FAILED' && attempts < 30) {
            attempts++;
            await new Promise(r => setTimeout(r, 2000));

            const statusRes = await request(app)
                .get('/api/v1/task/get/status')
                .query({ taskId })
                .set('Authorization', `Bearer ${token}`);

            status = statusRes.body.status;
            writeLog(`   [Attempt ${attempts}] Status: ${status}`);
        }

        if (status === 'FAILED') {
            const failMsg = `❌ Task Failed: ${testCase.name}`;
            console.error(failMsg);
            writeLog(failMsg);
        }
        expect(status).toBe('COMPLETED');
        
        const passMsg = `✅ Test Passed: ${testCase.name}`;
        logger.info(passMsg);
        writeLog(passMsg);

    }, 120000);
});
