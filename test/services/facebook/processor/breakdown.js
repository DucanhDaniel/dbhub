import dotenv from 'dotenv';
import fs from 'fs'; // [MỚI] Import File System
import path from 'path'; // [MỚI] Import Path
import { processFacebookJob } from '../../../../src/services/facebook/index.js';
import { writeDataToDatabase } from '../../../../src/db/dataWriter.js';
import prisma from '../../../../src/db/client.js';

// --- [BƯỚC 1] ---
dotenv.config();

// --- Task Logger ---
class TaskLogger {
  constructor(taskName) {
    this.taskName = taskName;
    this.startTime = Date.now();
    this.steps = [];
  }

  logStep(stepName, status = 'START', details = {}) {
    const timestamp = Date.now();
    const elapsed = ((timestamp - this.startTime) / 1000).toFixed(2);

    const log = {
      step: stepName,
      status,
      elapsed: `${elapsed}s`,
      timestamp: new Date(timestamp).toISOString(),
      ...details
    };

    this.steps.push(log);

    const statusSymbol = status === 'SUCCESS' ? '✅' : status === 'ERROR' ? '❌' : '▶️';
    console.log(`${statusSymbol} [${elapsed}s] ${stepName} - ${status}`, details.message || '');
  }

  getSummary() {
    const totalTime = ((Date.now() - this.startTime) / 1000).toFixed(2);
    return {
      taskName: this.taskName,
      totalTime: `${totalTime}s`,
      steps: this.steps,
      completed: new Date().toISOString()
    };
  }

  saveSummary(filename = 'task_log.json') {
    const summary = this.getSummary();
    const logPath = path.join(process.cwd(), filename);
    try {
      fs.writeFileSync(logPath, JSON.stringify(summary, null, 2));
      console.log(`📝 Task log saved to: ${logPath}`);
    } catch (error) {
      console.warn(`⚠️ Could not save task log: ${error.message}`);
    }
  }
}

const mockTaskLogger = {
    info: (msg) => console.log(`[INFO] ${msg}`),
    warn: (msg) => console.warn(`[WARN] ${msg}`),
    error: (msg) => console.error(`[ERROR] ${msg}`),
};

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
  endDate: '2025-10-23',
  startDate: '2025-10-23',
  accountsToProcess: [
//     { id: 'act_948290596967304', name: 'BM MẠNH SÁO 2' },
    { id : 'act_650248897235348', name: 'Cara Luna 2'}
  ],
  templateName: 'Campaign Performance by Region',
  selectedFields: [
 'campaign_id',
 'campaign_name',
 'account_id',
 'account_name',
 'region',
 'spend', 'impressions', 'clicks', 'ctr',
 'New Messaging Connections',
 'Cost per New Messaging',
 'Leads',
 'Cost Leads',
 'Purchases',
 'Cost Purchases',
 'Purchase Value',
 'Website Purchases',
 'On-Facebook Purchases',
 'date_start',
 'date_stop'
]
};

// --- [BƯỚC 4] ---
async function runTest() {
  const logger = new TaskLogger(sampleTaskParams.templateName);

  logger.logStep('Test Started', 'START', {
    message: `Running test for template: "${sampleTaskParams.templateName}"`,
    accountCount: sampleTaskParams.accountsToProcess.length
  });

  try {
    // 1. Gọi hàm xử lý Facebook
    logger.logStep('Process Facebook Job', 'START');
    const processorResult = await processFacebookJob(sampleTaskParams, accessToken, "mock_user_id", mockTaskLogger);

    if (processorResult.status !== "SUCCESS") {
      logger.logStep('Process Facebook Job', 'ERROR', {
        message: processorResult.message || 'Unknown error'
      });
      throw new Error(`Lỗi từ Facebook Processor: ${processorResult.message || 'Unknown error'}`);
    }

    logger.logStep('Process Facebook Job', 'SUCCESS', {
      message: `Retrieved ${processorResult.newRows} rows`,
      rowCount: processorResult.newRows
    });

    // --- [MỚI] BƯỚC 1.5: Lưu dữ liệu thô ra file JSON ---
    if (processorResult.data && processorResult.data.length > 0) {
      logger.logStep('Save Debug Data', 'START');
      const jsonFilePath = path.join(process.cwd(), 'debug_data.json');
      try {
        fs.writeFileSync(jsonFilePath, JSON.stringify(processorResult.data, null, 2));
        logger.logStep('Save Debug Data', 'SUCCESS', {
          message: `Saved ${processorResult.data.length} rows to ${jsonFilePath}`,
          filePath: jsonFilePath
        });
      } catch (fsError) {
        logger.logStep('Save Debug Data', 'ERROR', {
          message: fsError.message
        });
      }
    }
    // --- HẾT PHẦN MỚI ---

    logger.logStep('Test Completed', 'SUCCESS', {
      message: 'All steps completed successfully'
    });

  } catch (error) {
    logger.logStep('Test Failed', 'ERROR', {
      message: error.message,
      stack: error.stack
    });
    console.error("❌ TEST GẶP LỖI NGHIÊM TRỌNG!");
    console.error(`   Lỗi: ${error.message}`);
    console.error(`   Stack Trace: ${error.stack}`);
  } finally {
    await prisma.$disconnect();
    logger.logStep('Cleanup', 'SUCCESS', {
      message: 'Database connection closed'
    });

    // Lưu summary log
    logger.saveSummary('breakdown_test_log.json');
  }
}

// --- [BƯỚC 5] ---
runTest();
