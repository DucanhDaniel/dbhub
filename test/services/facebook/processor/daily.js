import dotenv from 'dotenv';
import fs from 'fs'; // [MỚI] Import File System
import path from 'path'; // [MỚI] Import Path
import { processFacebookJob } from '../../../../src/services/facebook/index.js';
import { writeDataToDatabase } from '../../../../src/db/dataWriter.js';
import prisma from '../../../../src/db/client.js';

// --- [BƯỚC 1] ---
dotenv.config();

// --- [BƯỚC 2] ---
let accessToken;
try {
  accessToken = process.env.FACEBOOK_ACCESS_TOKEN;
  console.log("Đã tải Access Token thành công.");
} catch (e) {
  console.error("Lỗi khi tải Access Token từ .env:", e.message);
  process.exit(1);
}

// --- [BƯỚC 3] ---
const sampleTaskParams = {

  templateName: 'Campaign Daily Report',
  startDate: "2025-10-23",
  endDate: "2025-10-28",
  accountsToProcess: [
    { id: "act_948290596967304", name: "BM MẠNH SÁO 2" }
  ],
  selectedFields: [
    "id", "name", "account_id", "account_name", "date_start", "date_stop", "status", "effective_status", "daily_budget", "lifetime_budget",
    "budget_remaining", "created_time", "spend", "impressions", "reach", "clicks", "ctr", "cpc", "cpm", "frequency",
    "New Messaging Connections", "Cost per New Messaging", "Leads", "Cost Leads", "Purchases", "Cost Purchases", "Purchase Value", "Purchase ROAS", "Website Purchases", "On-Facebook Purchases"
  ]
};

// --- [BƯỚC 4] ---
// Logger đơn giản để hiển thị log ra console
const taskLogger = {
  info: (msg) => console.log(`[INFO] ${msg}`),
  warn: (msg) => console.warn(`[WARN] ${msg}`),
  error: (msg) => console.error(`[ERROR] ${msg}`)
};

async function runTest() {
  console.log(`Bắt đầu chạy test cho template: "${sampleTaskParams.templateName}"`);
  try {
    // 1. Gọi hàm xử lý Facebook
    console.log("Đang gọi processFacebookJob...");
    const userId = "test_user_id"; // ID người dùng giả lập
    const processorResult = await processFacebookJob(sampleTaskParams, accessToken, userId, taskLogger);

    if (processorResult.status !== "SUCCESS") {
      throw new Error(`Lỗi từ Facebook Processor: ${processorResult.message || 'Unknown error'}`);
    }

    console.log(`Facebook Processor hoàn thành. Nhận được ${processorResult.newRows} dòng dữ liệu.`);

    // --- [MỚI] BƯỚC 1.5: Lưu dữ liệu thô ra file JSON ---
    if (processorResult.data && processorResult.data.length > 0) {
      const jsonFilePath = path.join(process.cwd(), 'debug_data.json');
      try {
        fs.writeFileSync(jsonFilePath, JSON.stringify(processorResult.data, null, 2));
        console.log(`✅ Đã lưu ${processorResult.data.length} dòng dữ liệu vào file: ${jsonFilePath}`);
      } catch (fsError) {
        console.warn(`CẢNH BÁO: Không lưu được file JSON debug: ${fsError.message}`);
      }
    }
    // --- HẾT PHẦN MỚI ---

    // 2. Gọi hàm ghi dữ liệu vào Database
    if (processorResult.data && processorResult.data.length > 0) {
      console.log("Đang gọi writeDataToDatabase...");
      const dbResult = await writeDataToDatabase(sampleTaskParams.templateName, processorResult.data, userId);

      if (!dbResult.success) {
        throw new Error(`Lỗi khi ghi vào DB: ${dbResult.error || 'Unknown DB error'}`);
      }
      console.log(`writeDataToDatabase hoàn thành. Ghi thành công ${dbResult.count} dòng.`);
    } else {
      console.log("Không có dữ liệu mới để ghi vào database.");
    }

    console.log("✅ Hoàn tất thực thi test thành công!");

  } catch (error) {
    console.error("❌ TEST GẶP LỖI NGHIÊM TRỌNG!");
    console.error(`   Lỗi: ${error.message}`);
    console.error(`   Stack Trace: ${error.stack}`);
  } finally {
    await prisma.$disconnect();
    console.log("Đã đóng kết nối database.");
  }
}

// --- [BƯỚC 5] ---
runTest();
