import { fetchTiktokShopApi, getAllTiktokProductIds } from '../api.js';
import { formatTimestamp, getShopCipher, sleep } from '../utils.js';

/**
 * Process TikTok Shop Product Detail Performance Report V202405
 * This processor fetches product-level performance metrics including:
 * - GMV, orders, units sold
 * - Impressions, page views, CTR
 * - Breakdowns by type: LIVE, VIDEO, SHOPPING_CENTER
 *
 * @param {Object} params - Task parameters
 * @param {Object} config - Template configuration
 * @param {string} accessToken - TikTok Shop access token
 * @param {string} userId - User ID
 * @param {Object} task_logger - Logger instance
 * @returns {Object} { status, data, newRows, message }
 */
export async function processProductPerformance(params, config, accessToken, userId, task_logger) {
  const { chunk, startDate, endDate, selectedFields, templateName } = params;
  const shopInfo = chunk.accountsToProcess[0];

  // Get shop cipher (updates shopInfo with shop_cipher if not present)
  await getShopCipher(shopInfo, accessToken, task_logger);
  const shopCipher = shopInfo.shop_cipher;

  task_logger.info(`[TTS PRODUCT PERF] Processing ${templateName} for shop: ${shopInfo.name}`);

  // PHASE 1: Get all products for this shop
  task_logger.info(`[TTS PRODUCT PERF] Phase 1: Fetching all products...`);
  const allProducts = await getAllTiktokProductIds(shopInfo, accessToken, task_logger);

  if (allProducts.length === 0) {
    task_logger.warn(`[TTS PRODUCT PERF] No products found for shop: ${shopInfo.name}`);
    return {
      status: "SUCCESS",
      data: [],
      newRows: 0,
      message: "No products found for this shop"
    };
  }

  task_logger.info(`[TTS PRODUCT PERF] Found ${allProducts.length} products. Processing in batches of 40...`);

  // PHASE 2: Process products in batches
  const BATCH_SIZE = 40;
  let allDataRows = [];

  // Split products into batches of 40
  const productBatches = [];
  for (let i = 0; i < allProducts.length; i += BATCH_SIZE) {
    productBatches.push(allProducts.slice(i, i + BATCH_SIZE));
  }

  task_logger.info(`[TTS PRODUCT PERF] Processing ${productBatches.length} batches...`);

  // Helper function to get breakdown value by type
  const getBreakdownValue = (breakdownArray, type) => {
    if (!breakdownArray || !Array.isArray(breakdownArray)) return 0;
    const found = breakdownArray.find(item => item.type === type);
    return found ? parseFloat(found.amount || 0) : 0;
  };

  // Process each batch
  for (let batchIndex = 0; batchIndex < productBatches.length; batchIndex++) {
    const batch = productBatches[batchIndex];
    task_logger.info(`[TTS PRODUCT PERF] Processing batch ${batchIndex + 1}/${productBatches.length} (${batch.length} products)...`);

    // Create array of promises for execution
    const fetchPromises = batch.map(async (product) => {
      const path = `/analytics/202405/shop_products/${product.id}/performance`;
      const queryParams = {
        shop_cipher: String(shopCipher),
        start_date_ge: startDate,
        end_date_lt: endDate,
        granularity: "ALL", // Aggregate over entire time period
        currency: "LOCAL",
        with_comparison: false
      };

      let retryCount = 0;
      let success = false;
      let finalResult = null;

      while (retryCount < 3 && !success) {
        try {
          if (retryCount > 0) {
            const retryDelay = 2000 + (retryCount * 2000);
            task_logger.warn(`[TTS PRODUCT PERF] Retry ${retryCount} for product ${product.id}, waiting ${retryDelay}ms`);
            await sleep(retryDelay);
          }

          const response = await fetchTiktokShopApi(
            path,
            "GET",
            queryParams,
            null,
            accessToken,
            task_logger
          );

          success = true;

          // Response structure: data -> performance -> intervals
          const performanceData = response.performance || (response.data && response.data.performance);

          if (!performanceData || !performanceData.intervals || performanceData.intervals.length === 0) {
            task_logger.warn(`[TTS PRODUCT PERF] No performance data for product: ${product.name} (${product.id})`);
            finalResult = null;
            continue;
          }

          // Process each interval (usually just one with granularity: ALL)
          const rows = [];
          performanceData.intervals.forEach(interval => {
            const row = {
              "shop_name": shopInfo.name,
              "product_name": product.name || "Unknown Product",
              "product_id": product.id,
              "sku_ids": product.skus || "",

              "start_date": interval.start_date,
              "end_date": interval.end_date,

              // === TOTAL METRICS ===
              "gmv_amount": interval.gmv ? parseFloat(interval.gmv.amount || 0) : 0,
              "gmv_currency": interval.gmv ? interval.gmv.currency : "",
              "orders": interval.orders || 0,
              "units_sold": interval.units_sold || 0,
              "impressions": interval.impressions || 0,
              "page_views": interval.page_views || 0,
              "avg_page_visitors": interval.avg_page_visitors || 0,
              "click_through_rate": parseFloat(interval.click_through_rate || 0),

              // === LIVE BREAKDOWNS ===
              "gmv_live": getBreakdownValue(interval.gmv_breakdowns, "LIVE"),
              "units_sold_live": getBreakdownValue(interval.unit_sold_breakdowns, "LIVE"),
              "impressions_live": getBreakdownValue(interval.impression_breakdowns, "LIVE"),
              "page_views_live": getBreakdownValue(interval.page_view_breakdowns, "LIVE"),
              "ctr_live": getBreakdownValue(interval.click_through_rate_breakdowns, "LIVE"),

              // === VIDEO BREAKDOWNS ===
              "gmv_video": getBreakdownValue(interval.gmv_breakdowns, "VIDEO"),
              "units_sold_video": getBreakdownValue(interval.unit_sold_breakdowns, "VIDEO"),
              "impressions_video": getBreakdownValue(interval.impression_breakdowns, "VIDEO"),
              "page_views_video": getBreakdownValue(interval.page_view_breakdowns, "VIDEO"),
              "ctr_video": getBreakdownValue(interval.click_through_rate_breakdowns, "VIDEO"),

              // === SHOPPING CENTER BREAKDOWNS ===
              "gmv_shopping_center": getBreakdownValue(interval.gmv_breakdowns, "SHOPPING_CENTER"),
              "units_sold_shopping_center": getBreakdownValue(interval.unit_sold_breakdowns, "SHOPPING_CENTER"),
              "impressions_shopping_center": getBreakdownValue(interval.impression_breakdowns, "SHOPPING_CENTER"),
              "page_views_shopping_center": getBreakdownValue(interval.page_view_breakdowns, "SHOPPING_CENTER"),
              "ctr_shopping_center": getBreakdownValue(interval.click_through_rate_breakdowns, "SHOPPING_CENTER")
            };

            rows.push(row);
          });

          finalResult = rows;

        } catch (error) {
          const errMsg = error.message || "";

          if (retryCount < 2) {
            task_logger.warn(`[TTS PRODUCT PERF] Retryable error for product ${product.id}: ${errMsg}`);
            // success stays false, loop continues
          } else {
            task_logger.error(`[TTS PRODUCT PERF] Error fetching product ${product.id}: ${errMsg}`);
            finalResult = null;
            break; // Fatal or too many retries
          }
        }
        retryCount++;
      }

      return finalResult;
    });

    // Execute all requests in parallel for this batch
    try {
      const batchResults = await Promise.all(fetchPromises);

      // Flatten results and filter out nulls
      batchResults.forEach(result => {
        if (result && Array.isArray(result)) {
          allDataRows.push(...result);
        }
      });

      task_logger.info(`[TTS PRODUCT PERF] Batch ${batchIndex + 1} completed. Total rows so far: ${allDataRows.length}`);

      // Add delay between batches to avoid rate limiting
      if (batchIndex < productBatches.length - 1) {
        await sleep(500); // 500ms delay between batches
      }

    } catch (error) {
      task_logger.error(`[TTS PRODUCT PERF] Error processing batch ${batchIndex + 1}: ${error.message}`);
      // Continue with next batch even if this one fails
      await sleep(2000); // Longer delay on error
    }
  }

  task_logger.info(`[TTS PRODUCT PERF] Completed. Total rows: ${allDataRows.length}`);

  // Return standardized result
  return {
    status: "SUCCESS",
    data: allDataRows,
    newRows: allDataRows.length,
    message: `Successfully processed ${allProducts.length} products, ${allDataRows.length} performance interval(s)`
  };
}
