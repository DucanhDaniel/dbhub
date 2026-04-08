import { getPancakeTemplateConfigByName } from './helpers.js';
import { getPageToken } from './api.js';
import { processStandardReport } from './processors/pancake_report.js';
import { processFullReport } from './processors/pancake_full.js';
import { writeDataToDatabase } from '../../db/dataWriter.js';
import fs from 'fs';
import path from 'path';

/**
 * Main dispatcher for Pancake jobs.
 * @param {object} params - { templateName, startDate, endDate, pageIds, pageNames, selectedFields, ... }
 * @param {string} userToken - Pancake User Token.
 * @param {string} userId - User ID for logging.
 * @param {object} task_logger - Logger instance.
 */
export async function processPancakeJob(params, userToken, userId, task_logger, taskId) {
    const { templateName, pageIds } = params;
    const templateConfig = getPancakeTemplateConfigByName(templateName);

    if (!templateConfig) {
        throw new Error(`Pancake template not found: ${templateName}`);
    }

    // Chuẩn hóa pageNames thành map nếu nó là array (để khớp với logic của processor)
    if (params.pageNames && Array.isArray(params.pageNames)) {
        const pageNamesMap = {};
        pageIds.forEach((id, index) => {
            pageNamesMap[String(id)] = params.pageNames[index] || String(id);
        });
        params.pageNames = pageNamesMap;
    }

    task_logger.info(`Processing Pancake template "${templateName}" (Type: ${templateConfig.type})`);

    let allResults = [];

    for (let i = 0; i < pageIds.length; i++) {
        const pageId = String(pageIds[i]);
        task_logger.info(`Fetching page ${i + 1}/${pageIds.length}: ${pageId}`);

        try {
            // 1. Get Page Token
            const pageToken = await getPageToken(pageId, userToken);
            if (!pageToken) {
                task_logger.error(`Could not generate token for page ${pageId}. Skipping.`);
                continue;
            }

            // 2. Dispatch to Processor
            let pageRows = [];
            if (templateConfig.type === "CONVERSATIONS_FULL") {
                pageRows = await processFullReport(pageId, pageToken, params, params.taskId, task_logger);
            } else {
                pageRows = await processStandardReport(pageId, pageToken, templateConfig, params, params.taskId, task_logger);
            }

            if (pageRows && pageRows.length > 0) {
                // If selectedFields are provided, ensure they are ordered/filtered
                const orderedRows = pageRows.map(row => {
                    if (!params.selectedFields || params.selectedFields.length === 0) return row;
                    const ordered = {};
                    params.selectedFields.forEach(f => {
                        ordered[f] = (row[f] !== undefined && row[f] !== null) ? row[f] : "";
                    });
                    return ordered;
                });
                allResults = allResults.concat(orderedRows);
                task_logger.info(`Page ${pageId}: Fetched ${orderedRows.length} rows.`);
            } else {
                task_logger.info(`Page ${pageId}: No data found.`);
            }

        }
        catch (e) {
            task_logger.error(`Error processing page ${pageId}: ${e}`);
            throw e;
        }
    }

    if (allResults) {
        if (allResults.length > 0) {
            task_logger.info(`[${taskId}] Nhận ${allResults.length} dòng.`);
            // db Result would go here.
            const dbResult = await writeDataToDatabase(
                templateName,
                allResults,
                userId,
                taskId
            );

            allResults.newRows = dbResult.count;

            if (!dbResult.success) {
                throw new Error(dbResult.error || `[${taskId}] Lỗi không xác định khi ghi DB`);
            }

            // try {
            //     const outDir = path.join(process.cwd(), 'data', 'pancake');
            //     if (!fs.existsSync(outDir)) {
            //         fs.mkdirSync(outDir, { recursive: true });
            //     }
            //     // Làm sạch tên file
            //     const safeName = templateName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
            //     const outFile = path.join(outDir, `${safeName}.json`);
            //     fs.writeFileSync(outFile, JSON.stringify(allResults, null, 2), 'utf-8');
            //     task_logger.info(`[${taskId}] Đã lưu tạm dữ liệu ra file: ${outFile}`);
            // } catch (err) {
            //     task_logger.error(`[${taskId}] Lỗi khi ghi file tạm: ${err.message}`);
            // }




        } else {
            task_logger.info(`[${taskId}] Không có dữ liệu mới.`);
        }
    }

    return {
        status: "SUCCESS",
        data: allResults,
        newRows: allResults.length
    };
}
