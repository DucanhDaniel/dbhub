import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { processGoogleJob } from '../../../src/services/google/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Mock Logger
const mockLogger = {
    info: (msg) => console.log(`[INFO] ${msg}`),
    warn: (msg) => console.warn(`[WARN] ${msg}`),
    error: (msg) => console.error(`[ERROR] ${msg}`),
};

async function runTest() {
    console.log("🚀 Bắt đầu test module Google Ads...");
    const TEST_ACCOUNT = {
        id: "9521886125",
        name: "3. Cara Luna (9521886125)",
        mccId: "1767862156"
    };
    // Tạo mock task
    const task = {
        taskId: "TEST-GOOGLE-001",
        params: {
            templateName: "Shopping Product Report",
            chunk: {
                accountsToProcess: [TEST_ACCOUNT]
            },
            startDate: "2025-01-01",
            endDate: "2026-03-22",
            selectedFields: [
                "campaign_id", "campaign_name", "adgroup_id", "adgroup_name", "product_item_id", "product_title", "product_brand", "product_type_l1", "cost", "impressions",
                "clicks", "ctr", "conversions", "conversions_value", "all_conversions", "date"
            ]
        }
    };

    const ACCESS_TOKEN = process.env.GOOGLE_ACCESS_TOKEN;
    const USER_ID = "test_user_id";

    try {
        // Gọi hàm xử lý chính
        const result = await processGoogleJob(
            task,
            ACCESS_TOKEN,
            USER_ID,
            mockLogger,
            false
        );

        console.log("✅ Xử lý thành công!");
        console.log(`- Trạng thái: ${result.status}`);
        console.log(`- Số dòng: ${result.newRows}`);

        if (result.data && result.data.length > 0) {
            // Đảm bảo thư mục 'data' tồn tại
            const dataFolder = path.join(__dirname, 'data');
            if (!fs.existsSync(dataFolder)) {
                fs.mkdirSync(dataFolder, { recursive: true });
                console.log(`📁 Đã tạo thư mục: ${dataFolder}`);
            }

            // Đường dẫn file output
            const outputFile = path.join(dataFolder, 'google_result.json');

            // Ghi ra file
            fs.writeFileSync(outputFile, JSON.stringify(result, null, 2), 'utf-8');
            console.log(`💾 Đã lưu kết quả trả về vào: ${outputFile}`);
        } else {
            console.log("⚠️ Không có dữ liệu trả về từ API.");
        }
    } catch (error) {
        console.error("❌ Lỗi khi chạy test:", error.message);
    }
}

// Chạy test
runTest();
