import { getGoogleTemplateConfigByName } from './helpers.js';
import { processGAQLReport } from './processors/gaql_report.js';
import { writeDataToDatabase } from '../../db/dataWriter.js';
import logger from '../../utils/logger.js';
import fs from 'fs';
import path from 'path';

/**
 * Main dispatcher for Google Ads tasks.
 * @param {object} task - The full task object { taskId, params, ... }.
 * @param {string} accessToken - Google Ads Access Token.
 * @param {string} developerToken - Google Ads Developer Token.
 * @param {string} userId - User ID.
 * @param {object} task_logger - Task specific logger.
 * @param {boolean} writeData - Whether to write data to database.
 * @returns {Promise<object>} - { status, data?, newRows, message? }
 */
export async function processGoogleJob(task, accessToken, userId, task_logger, writeData = true) {
  const developerToken = process.env.GOOGLE_DEVELOPER_TOKEN;
  const { taskId, params } = task;
  const templateName = params.templateName;
  const templateConfig = getGoogleTemplateConfigByName(templateName);

  if (!templateConfig) {
    task_logger.error(`[Google Dispatcher] Task ${taskId}: Template not found "${templateName}"`);
    throw new Error(`Google Ads template not found: ${templateName}`);
  }

  task_logger.info(`Processing template "${templateName}" (Type: ${templateConfig.type})`);

  let processorResult;
  switch (templateConfig.type) {
    case "GAQL_REPORT":
      processorResult = await processGAQLReport(params, templateConfig, accessToken, developerToken, taskId, task_logger);
      break;
    default:
      throw new Error(`Unsupported Google Ads template type: ${templateConfig.type}`);
  }

  if (writeData && processorResult) {
    if (processorResult.status !== "SUCCESS") {
      throw new Error(processorResult.message || `[${taskId}] Processor thất bại`);
    }

    if (processorResult.data && processorResult.data.length > 0) {
      logger.info(`[${taskId}] Nhận ${processorResult.data.length} dòng.`);
      // db Result would go here.
      const dbResult = await writeDataToDatabase(
        templateName,
        processorResult.data,
        userId,
        taskId
      );

      processorResult.newRows = dbResult.count;

      if (!dbResult.success) {
        throw new Error(dbResult.error || `[${taskId}] Lỗi không xác định khi ghi DB`);
      }

      // try {
      //   const outDir = path.join(process.cwd(), 'data', 'google');
      //   if (!fs.existsSync(outDir)) {
      //     fs.mkdirSync(outDir, { recursive: true });
      //   }
      //   // Làm sạch tên file
      //   const safeName = templateName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      //   const outFile = path.join(outDir, `${safeName}.json`);
      //   fs.writeFileSync(outFile, JSON.stringify(processorResult.data, null, 2), 'utf-8');
      //   logger.info(`[${taskId}] Đã lưu tạm dữ liệu ra file: ${outFile}`);
      // } catch (err) {
      //   logger.error(`[${taskId}] Lỗi khi ghi file tạm: ${err.message}`);
      // }




    } else {
      logger.info(`[${taskId}] Không có dữ liệu mới.`);
    }
  }

  return processorResult;
}
