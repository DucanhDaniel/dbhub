import request from 'supertest';
import { createApiServer } from '../../../src/api/server.js';
import prisma from '../../../src/db/client.js';
import { authService } from '../../../src/services/auth/auth.service.js';
import { initializeWorker, taskQueue } from '../../../src/core/jobQueue.js';

const app = createApiServer();

const TEST_USER = {
    username: "concurrency_tester",
    email: "concurrent@opendb.com",
    password: "password123",
    settings: { "TIKTOK_ACCESS_TOKEN": process.env.TIKTOK_ACCESS_TOKEN || "mock-token" }
};

// Số lượng lịch muốn test chạy cùng lúc
const TOTAL_SCHEDULES = 6; 

describe('Schedule Concurrency Flow (E2E)', () => {
    let token;
    let userId;
    let worker;
    let createdScheduleIds = [];

    beforeAll(async () => {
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

    afterAll(async () => {
        // Cleanup dữ liệu sau khi test
        if (userId) {
            await prisma.taskLog.deleteMany({ where: { userId } });
            await prisma.taskMetric.deleteMany({ where: { userId } });
            
            // Xóa các lịch đã tạo trong test này
            if (createdScheduleIds.length > 0) {
                await prisma.taskSchedule.deleteMany({ 
                    where: { id: { in: createdScheduleIds } } 
                });
            }
        }
        
        await taskQueue.close();
        if (worker) await worker.close();
        await prisma.$disconnect();
    });

    test(`Should trigger ${TOTAL_SCHEDULES} tasks simultaneously`, async () => {
        console.log(`\n[${new Date().toISOString()}] 🚀 Bắt đầu tạo ${TOTAL_SCHEDULES} lịch chạy cùng lúc...`);
        
        // 1. Chuẩn bị Payload cho 6 lịch
        const schedulePayloads = Array.from({ length: TOTAL_SCHEDULES }).map((_, index) => ({
            name: `Concurrent Test #${index + 1} - ${Date.now()}`,
            cronExpression: "* * * * *", // Chạy mỗi phút (sẽ kích hoạt cùng lúc ở giây :00 tiếp theo)
            timezone: "Asia/Ho_Chi_Minh",
            taskData: {
                sendEmail: false, // Tắt email để test cho nhẹ
                taskType: "TIKTOK_GMV", 
                description: `Load Test ${index + 1}`,
                params: { 
                    "endDate": "2025-12-01",
                    "startDate": "2025-12-01",
                    "templateName": "GMV All Campaign Performance",
                    "accountsToProcess": [{ "id": "6967547145545105410", "name": "Test Advertiser" }],
                    "shopsToProcess": [{ "id": "7494600253418473607", "name": "Test Store" }],
                    "selectedFields": [
                            "start_date",
                            "end_date",
                            "advertiser_id",
                            "advertiser_name",
                            "store_id",
                            "store_name",
                            "campaign_id",
                            "stat_time_day",
                            "campaign_name",
                            "cost",
                            "orders",
                            "roi",
                            "cost_per_order",
                            "gross_revenue",
                            "net_cost",
                            "roas_bid",
                            "operation_status",
                            "schedule_type",
                            "schedule_start_time",
                            "schedule_end_time",
                            "target_roi_budget",
                            "bid_type",
                            "max_delivery_budget"] 
                }
            }
        }));

        // 2. Gọi API tạo song song (Parallel Requests)
        const createPromises = schedulePayloads.map(payload => 
            request(app)
                .post('/api/v1/schedules')
                .set('Authorization', `Bearer ${token}`)
                .send(payload)
        );

        const responses = await Promise.all(createPromises);

        // Kiểm tra tất cả đều tạo thành công
        responses.forEach(res => {
            expect(res.statusCode).toBe(201);
            createdScheduleIds.push(res.body.id);
        });

        console.log(`✅ Đã tạo thành công ${createdScheduleIds.length} lịch.`);
        console.log("⏳ Đang chờ Scheduler kích hoạt (Max 70s)...");

        // 3. Polling kiểm tra kết quả
        // Chúng ta chờ đến khi bảng TaskMetric xuất hiện đủ 6 task tương ứng với 6 scheduleId kia
        let foundTasks = [];
        const maxRetries = 14; // 70 giây
        
        for (let i = 0; i < maxRetries; i++) {
            await new Promise(r => setTimeout(r, 5000)); // Chờ 5s mỗi lần check

            // Tìm tất cả các task metric thuộc về các schedule vừa tạo
            const metrics = await prisma.taskMetric.findMany({
                where: { 
                    userId: userId,
                    scheduleId: { in: createdScheduleIds } 
                },
                select: { id: true, scheduleId: true, status: true }
            });

            foundTasks = metrics;
            
            console.log(`[${new Date().toLocaleTimeString()}] Check #${i+1}: Tìm thấy ${foundTasks.length}/${TOTAL_SCHEDULES} tasks.`);

            // Nếu đã tìm thấy đủ số lượng task mong muốn
            if (foundTasks.length === TOTAL_SCHEDULES) {
                console.log(`✅ SUCCESS: Hệ thống đã kích hoạt đủ ${TOTAL_SCHEDULES} tasks!`);
                break;
            }
        }

        // 4. Assertions
        if (foundTasks.length < TOTAL_SCHEDULES) {
            console.error(`❌ FAILURE: Chỉ kích hoạt được ${foundTasks.length}/${TOTAL_SCHEDULES} tasks sau 70s.`);
            console.error("Các Schedule ID đã tạo:", createdScheduleIds);
            console.error("Các Task ID tìm thấy:", foundTasks.map(t => t.scheduleId));
        }

        expect(foundTasks.length).toBe(TOTAL_SCHEDULES);

        // Kiểm tra xem có task nào bị FAILED ngay lập tức không (ví dụ do lỗi concurrency DB)
        const failedTasks = foundTasks.filter(t => t.status === 'FAILED');
        if (failedTasks.length > 0) {
            console.warn(`⚠️ Cảnh báo: Có ${failedTasks.length} task bị Failed (có thể do lỗi logic worker).`);
        }

    }, 90000); // Tăng timeout lên 90s cho chắc

});