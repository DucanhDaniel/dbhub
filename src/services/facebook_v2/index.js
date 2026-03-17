import { FacebookAdsBaseReporter } from './processors_v2/base_reporter.js';
import { FacebookDailyReporter } from './processors_v2/daily_reporter.js';
import { FacebookBreakdownReporter } from './processors_v2/breakdown_reporter.js';
import { FacebookGenericReporter } from './processors_v2/generic_reporter.js';
import { writeDataToDatabase } from '../../db/dataWriter.js';

import { processBillingReport } from './processors_v2/billing_reporter.js';
import fs from 'fs';
import path from 'path';

/**
 * Main dispatcher cho tất cả các Facebook V2 jobs.
 * Route templateConfig.type đến đúng processor.
 *
 * @param {object} options - Task options từ Task Manager.
 * @param {string} options.taskId - Task ID
 * @param {string} options.templateName - Template name
 * @param {Array<object>} options.accountsToProcess - Danh sách accounts
 * @param {string} options.startDate - Start date (YYYY-MM-DD)
 * @param {string} options.endDate - End date (YYYY-MM-DD)
 * @param {Array<string>} options.selectedFields - Selected fields
 * @param {string} accessToken - Facebook Access Token.
 * @param {string} userId - User ID.
 * @param {object} task_logger - Logger instance.
 * @param {Function} [progressCallback] - Progress callback (optional).
 * @returns {Promise<object>} - { status, data, newRows }
 */
export async function processFacebookV2Job(options, accessToken, userId, task_logger, writeData = true) {
    const { taskId, templateName, accountsToProcess, startDate, endDate, selectedFields } = options;

    const templateConfig = FacebookAdsBaseReporter.getFacebookTemplateConfigByName(templateName);

    if (!templateConfig) {
        throw new Error(`[facebook_v2] Template không được hỗ trợ: "${templateName}"`);
    }

    task_logger.info(`[facebook_v2] Dispatching job for type: ${templateConfig.type}`);

    let reporter;
    let processorResult;

    switch (templateConfig.type) {
        // --- FAD: Performance Overview Reports ---
        case 'FAD_PERFORMANCE':
        case 'FAD_PERFORMANCE_ADSET':
        case 'FAD_PERFORMANCE_AD':
        case 'FAD_AD_CREATIVE': {
            reporter = new FacebookGenericReporter({
                accessToken,
                email: userId,
                task_logger,
            });

            const data = await reporter.getReport(
                accountsToProcess,
                startDate,
                endDate,
                templateName,
                selectedFields
            );

            processorResult = {
                status: 'SUCCESS',
                data,
                newRows: data.length,
            };
            break;
        }
        // --- FAD: Daily Reports ---
        case 'FAD_ACCOUNT_DAILY':
        case 'FAD_CAMPAIGN_DAILY':
        case 'FAD_ADSET_DAILY':
        case 'FAD_AD_DAILY':
        case 'FAD_AD_CREATIVE_DAILY': {
            reporter = new FacebookDailyReporter({
                accessToken,
                email: userId,
                task_logger,
            });

            const dailyData = await reporter.getReport(
                accountsToProcess,
                startDate,
                endDate,
                templateName,
                selectedFields
            );

            processorResult = {
                status: 'SUCCESS',
                data: dailyData,
                newRows: dailyData.length,
            };
            break;
        }
        // --- FAD: Breakdown Reports ---
        case 'FAD_CAMPAIGN_BY_AGE':
        case 'FAD_CAMPAIGN_BY_AGE_GENDER':
        case 'FAD_CAMPAIGN_BY_GENDER':
        case 'FAD_CAMPAIGN_PLATFORM':
        case 'FAD_CAMPAIGN_BY_REGION':
        case 'FAD_CAMPAIGN_BY_HOUR': {
            reporter = new FacebookBreakdownReporter({
                accessToken,
                email: userId,
                task_logger,
            });

            const data = await reporter.getReport(
                accountsToProcess,
                startDate,
                endDate,
                templateName,
                selectedFields
            );

            processorResult = {
                status: 'SUCCESS',
                data,
                newRows: data.length,
            };
            break;
        }

        case "FBT_BILLING":
            processorResult = await processBillingReport(options, accessToken, task_logger);
            break;

        default:
            throw new Error(`[facebook_v2] Loại template không được hỗ trợ: "${templateConfig.type}"`);
    }

    if (writeData && processorResult) {
        // Kiểm tra kết quả Processor
        if (processorResult.status !== "SUCCESS") {
            throw new Error(processorResult.message || `[${taskId}] Processor thất bại`);
        }

        if (processorResult.data && processorResult.data.length > 0) {
            task_logger.info(`Đã nhận ${processorResult.data.length} dòng. Bắt đầu ghi vào DB...`);

            const dbResult = await writeDataToDatabase(
                templateName,
                processorResult.data,
                userId,
                taskId
            );

            // try {
            //     const debugPath = path.resolve(process.cwd(), 'data/debug');
            //     if (!fs.existsSync(debugPath)) {
            //         fs.mkdirSync(debugPath, { recursive: true });
            //     }
            //     const debugFile = path.join(debugPath, `${templateName}.json`);
            //     fs.writeFileSync(debugFile, JSON.stringify(processorResult.data, null, 2));
            //     task_logger.info(`Đã ghi dữ liệu debug log ra file: ${debugFile}`);
            // } catch (err) {
            //     task_logger.error(`Lỗi khi ghi dữ liệu debug: ${err.message}`);
            // }

            processorResult.newRows = dbResult.count;

            if (!dbResult.success) {
                throw new Error(dbResult.error || `[${taskId}] Lỗi không xác định khi ghi DB`);
            }
        } else {
            task_logger.info(`Không có dữ liệu mới để ghi vào database.`);
        }
    }


    return processorResult;
}
