import { fetchTiktokShopApi } from '../api.js';
import { formatTimestamp, getShopCipher } from '../utils.js';

/**
 * Process TikTok Shop Performance Report V202405
 * This processor fetches shop-level performance metrics including:
 * - GMV, refunds, average order value
 * - Orders, buyers, units sold
 * - Product impressions and page views
 *
 * @param {Object} params - Task parameters
 * @param {Object} config - Template configuration
 * @param {string} accessToken - TikTok Shop access token
 * @param {string} userId - User ID
 * @param {Object} task_logger - Logger instance
 * @returns {Object} { status, data, newRows, message }
 */
export async function processShopPerformance(params, config, accessToken, userId, task_logger) {
  const { chunk, startDate, endDate, selectedFields, templateName } = params;
  const shopInfo = chunk.accountsToProcess[0];

  // Get shop cipher (updates shopInfo with shop_cipher if not present)
  await getShopCipher(shopInfo, accessToken, task_logger);
  const shopCipher = shopInfo.shop_cipher;

  task_logger.info(`[TTS SHOP PERF] Processing ${templateName} for shop: ${shopInfo.name}`);

  // API path for shop performance
  const path = "/analytics/202405/shop/performance";

  // Query parameters
  const queryParams = {
    shop_cipher: String(shopCipher),
    start_date_ge: startDate, // Format: YYYY-MM-DD
    end_date_lt: endDate,     // Format: YYYY-MM-DD
    granularity: "1D",        // Aggregate over time period (or use 'DAILY' for daily breakdown)
    currency: "LOCAL",        // Use local currency
    with_comparison: false    // Disable comparison to reduce response size
  };

  let dataRows = [];

  try {
    task_logger.info(`[TTS SHOP PERF] Fetching performance data from ${startDate} to ${endDate}`);

    // Call API
    const response = await fetchTiktokShopApi(
      path,
      "GET",
      queryParams,
      null,
      accessToken,
      task_logger
    );

    // Response structure: data -> performance -> intervals (array)
    const performanceData = response.performance || (response.data && response.data.performance);

    if (performanceData && performanceData.intervals && performanceData.intervals.length > 0) {
      task_logger.info(`[TTS SHOP PERF] Found ${performanceData.intervals.length} intervals`);

      performanceData.intervals.forEach(interval => {
        // Flatten nested money objects (amount + currency)
        // TikTok returns money as { amount: "100", currency: "USD" }
        // Extract the amount value

        let row = {
          "shop_name": shopInfo.name,
          "start_date": interval.start_date,
          "end_date": interval.end_date,

          // --- Currency group (wrapped in objects) ---
          "gmv_amount": interval.gmv ? parseFloat(interval.gmv.amount || 0) : 0,
          "gmv_currency": interval.gmv ? interval.gmv.currency : "",

          "refund_amount": interval.refunds ? parseFloat(interval.refunds.amount || 0) : 0,
          "avg_order_value": interval.avg_order_value ? parseFloat(interval.avg_order_value.amount || 0) : 0,

          // --- Order metrics group (integers) ---
          "orders": interval.orders || 0,
          "sku_orders": interval.sku_orders || 0,
          "units_sold": interval.units_sold || 0,
          "buyers": interval.buyers || 0,
          "cancellations_and_returns": interval.cancellations_and_returns || 0,

          // --- Traffic metrics group (integers) ---
          "product_impressions": interval.product_impressions || 0,
          "product_page_views": interval.product_page_views || 0,
          "avg_product_page_visitors": interval.avg_product_page_visitors || 0
        };

        dataRows.push(row);
      });
    } else {
      task_logger.warn(`[TTS SHOP PERF] No performance data found`);
    }

  } catch (error) {
    task_logger.error(`[TTS SHOP PERF] Error fetching performance: ${error.message}`);
    throw new Error(`Shop performance fetch failed: ${error.message}`);
  }

  task_logger.info(`[TTS SHOP PERF] Processed ${dataRows.length} rows`);

  // Return standardized result
  return {
    status: "SUCCESS",
    data: dataRows,
    newRows: dataRows.length,
    message: `Successfully processed ${dataRows.length} performance interval(s)`
  };
}
