import { getTiktokShopTemplateConfigByName } from './helpers.js';
import { processOrderReport } from './processors/order.js';
import { processSettlementReport } from './processors/settlement.js';
import { processTransactionByOrder } from './processors/transaction_by_order.js';
import { processPriceDetailReport } from './processors/price_detail.js';
import { processTransactionAggregateReport } from './processors/transaction_aggregate.js';
import { processTransactionByStatement } from './processors/transaction_by_statement.js';
import { processShopPerformance } from './processors/shop_performance.js';
import { processProductPerformance } from './processors/product_performance.js';
import { TTS_TEMPLATE_FIELD_MAPPINGS } from './constants.js';
import { writeDataToDatabase } from '../../db/dataWriter.js';

/**
 * Main TikTok Shop job processor
 * Routes tasks to appropriate processor based on template type
 *
 * @param {Object} options - Task options
 * @param {string} options.templateName - Template name
 * @param {Object} options.chunk - Chunk data with accountsToProcess
 * @param {string} options.startDate - Start date (YYYY-MM-DD)
 * @param {string} options.endDate - End date (YYYY-MM-DD)
 * @param {Array<string>} options.selectedFields - User selected fields
 * @param {string} accessToken - TikTok Shop access token
 * @param {string} userId - User ID
 * @param {Object} task_logger - Logger instance
 * @param {boolean} writeData - Whether to write data to database (default: true)
 * @returns {Object} { status, data, newRows, message }
 */
export async function processTiktokShopJob(options, accessToken, userId, task_logger, writeData = true) {
  console.log(options);
  const { templateName } = options;

  // 1. Get template configuration
  const templateConfig = getTiktokShopTemplateConfigByName(templateName);
  if (!templateConfig) {
    throw new Error(`Template không hợp lệ: "${templateName}"`);
  }

  task_logger.info(`[TTS] Processing job: ${templateName} (Type: ${templateConfig.type})`);

  // 2. Route to appropriate processor based on template type
  let processorResult;

  switch (templateConfig.type) {
    case "TTS_ORDER_REPORT":
    case "TTS_ORDER_ITEM_REPORT":
    case "TTS_ORDER_FULL_REPORT":
      processorResult = await processOrderReport(
        options,
        templateConfig,
        accessToken,
        userId,
        task_logger
      );
      break;

    case "TTS_FINANCE_SETTLEMENT":
      processorResult = await processSettlementReport(
        options,
        templateConfig,
        accessToken,
        userId,
        task_logger
      );
      break;

    case "TTS_TRANSACTION_BY_STATEMENT":
      processorResult = await processTransactionByStatement(
        options,
        templateConfig,
        accessToken,
        userId,
        task_logger
      );
      break;

    case "TTS_TRANSACTION_BY_ORDER_V202501":
      processorResult = await processTransactionByOrder(
        options,
        templateConfig,
        accessToken,
        userId,
        task_logger
      );
      break;

    case "TTS_PRICE_DETAIL_REPORT":
      processorResult = await processPriceDetailReport(
        options,
        templateConfig,
        accessToken,
        userId,
        task_logger
      );
      break;

    case "TTS_TRANSACTION_AGGREGATE_REPORT":
      processorResult = await processTransactionAggregateReport(
        options,
        templateConfig,
        accessToken,
        userId,
        task_logger
      );
      break;

    case "TTS_SHOP_PERFORMANCE_V202405":
      processorResult = await processShopPerformance(
        options,
        templateConfig,
        accessToken,
        userId,
        task_logger
      );
      break;

    case "TTS_PRODUCT_DETAIL_PERFORMANCE_V202405":
      processorResult = await processProductPerformance(
        options,
        templateConfig,
        accessToken,
        userId,
        task_logger
      );
      break;

    case "TTS_AFFILIATE_ORDER_SEARCH":
      // TODO: Implement affiliate order processor
      throw new Error(`Template type chưa được implement: ${templateConfig.type}`);

    default:
      throw new Error(`Template type không hỗ trợ: "${templateConfig.type}"`);
  }

  // 3. Map selectedFields to snake_case and filter result.data
  if (processorResult && processorResult.data && options.selectedFields && options.selectedFields.length > 0) {
    const fieldMapping = TTS_TEMPLATE_FIELD_MAPPINGS[templateConfig.type];

    if (fieldMapping) {
      // Map selectedFields từ display name sang snake_case
      const mappedFields = options.selectedFields
        .map(field => fieldMapping[field])
        .filter(field => field !== undefined); // Remove fields that don't have mapping

      if (mappedFields.length > 0) {
        task_logger.info(`[TTS] Filtering ${processorResult.data.length} rows to ${mappedFields.length} selected fields`);

        // Filter mỗi row trong result.data để chỉ giữ lại các field được chọn
        processorResult.data = processorResult.data.map(row => {
          const filteredRow = {};
          mappedFields.forEach(field => {
            if (row.hasOwnProperty(field)) {
              filteredRow[field] = row[field];
            }
          });
          return filteredRow;
        });

        task_logger.info(`[TTS] Data filtered successfully`);
      } else {
        task_logger.warn(`[TTS] No valid mapped fields found. Returning all fields.`);
      }
    } else {
      task_logger.warn(`[TTS] No field mapping found for template type: ${templateConfig.type}`);
    }
  }

  // 4. Handle database write (if enabled)
  if (writeData && processorResult) {
    if (processorResult.status !== "SUCCESS") {
      throw new Error(processorResult.message || "Processor failed");
    }

    // Write data to database
    if (processorResult.data && processorResult.data.length > 0) {
      task_logger.info(`[TTS] Received ${processorResult.data.length} rows. Starting database write...`);

      const dbResult = await writeDataToDatabase(
        templateName,
        processorResult.data,
        userId
      );

      processorResult.newRows = dbResult.count;

      if (!dbResult.success) {
        throw new Error(dbResult.error || "Unknown error when writing to database");
      }

      task_logger.info(`[TTS] Successfully wrote ${dbResult.count} rows to database.`);
    } else {
      task_logger.info(`[TTS] No data to write to database.`);
    }
  }

  return processorResult;
}

/**
 * Get all available TikTok Shop templates
 * Used by UI to display template options
 * @returns {Array} Template structure
 */
export { TIKTOK_SHOP_TEMPLATES_STRUCTURE } from './constants.js';
export { getTiktokShopTemplateConfigByName } from './helpers.js';

/**
 * Export shop authorization and helper functions
 */
export {
  getAuthorizedShops,
  getAllTiktokProductIds
} from './api.js';
