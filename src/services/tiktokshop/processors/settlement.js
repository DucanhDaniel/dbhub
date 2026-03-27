import { fetchAllTiktokShopPages, getShopCipher } from '../api.js';
import { formatTimestamp } from '../utils.js';

/**
 * Process TikTok Shop Finance Settlement Report
 * Fetches settlement/statement data from TikTok Shop
 *
 * @param {Object} params - Task parameters
 * @param {Object} config - Template configuration
 * @param {string} accessToken - TikTok Shop access token
 * @param {string} userId - User ID
 * @param {Object} task_logger - Logger instance
 * @returns {Object} { status, data, newRows, message }
 */
export async function processSettlementReport(params, config, accessToken, userId, task_logger) {
  const { chunk, startDate, endDate, selectedFields, templateName } = params;
  const shopInfo = chunk.accountsToProcess[0];

  // Get shop cipher (updates shopInfo with shop_cipher if not present)
  await getShopCipher(shopInfo, accessToken, task_logger);
  const shopCipher = shopInfo.shop_cipher;

  task_logger.info(`[TTS SETTLEMENT] Processing ${templateName} for shop: ${shopInfo.name}`);

  // Helper function to format date safely
  const fmtDate = (ts) => formatTimestamp(ts);

  // Fetch all settlements with pagination
  let allSettlements = [];

  try {
    const path = "/finance/202309/statements";

    // Convert dates to timestamps
    const startTimestamp = Math.floor(new Date(startDate).getTime() / 1000);
    const endTimestamp = Math.floor(new Date(endDate + 'T23:59:59').getTime() / 1000);

    const queryParams = {
      shop_cipher: String(shopCipher),
      page_size: 50,
      statement_time_ge: startTimestamp,
      statement_time_lt: endTimestamp,
      sort_field: "statement_time",
      sort_order: "ASC"
    };

    task_logger.info(`[TTS SETTLEMENT] Fetching settlements from ${startDate} to ${endDate}`);

    // Use pagination helper
    allSettlements = await fetchAllTiktokShopPages(
      path,
      queryParams,
      accessToken,
      task_logger,
      50 // max 50 pages
    );

    task_logger.info(`[TTS SETTLEMENT] Fetched ${allSettlements.length} settlements`);

  } catch (error) {
    task_logger.error(`[TTS SETTLEMENT] Error fetching settlements: ${error.message}`);
    throw error;
  }

  if (allSettlements.length === 0) {
    return {
      status: "SUCCESS",
      data: [],
      newRows: 0,
      message: "No settlements found in date range"
    };
  }

  // Process and flatten data
  const flattenedData = allSettlements.map(settlement => {
    const bank = settlement.bank_account_info || {};

    return {
      "shop_name": shopInfo.name,
      "settlement_id": String(settlement.id || ""),
      "payment_id": String(settlement.payment_id || ""),
      "status": settlement.payment_status,
      "settlement_amount": settlement.settlement_amount,
      "currency": settlement.currency,
      "revenue_amount": settlement.revenue_amount,
      "fee_amount": settlement.fee_amount,
      "adjustment_amount": settlement.adjustment_amount,
      "net_sales_amount": settlement.net_sales_amount,
      "shipping_cost_amount": settlement.shipping_cost_amount,
      "statement_time": fmtDate(settlement.statement_time),
      "paid_time": fmtDate(settlement.paid_time),
      "created_time": fmtDate(settlement.statement_time),
      "bank_account_masked": bank.bank_account_number
        ? `****${bank.bank_account_number.slice(-4)}`
        : "",
      "bank_name": bank.bank_name || ""
    };
  });

  task_logger.info(`[TTS SETTLEMENT] Processed ${flattenedData.length} rows`);

  // Return standardized result
  return {
    status: "SUCCESS",
    data: flattenedData,
    newRows: flattenedData.length,
    message: `Successfully processed ${allSettlements.length} settlements into ${flattenedData.length} rows`
  };
}
