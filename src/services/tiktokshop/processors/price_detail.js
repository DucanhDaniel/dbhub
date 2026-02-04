import { fetchTiktokShopApi } from '../api.js';
import { formatTimestamp, getShopCipher, dateToTimestamp, sleep } from '../utils.js';

/**
 * Process TikTok Shop Price Detail Report
 * This processor:
 * 1. Searches for orders in the date range (by create_time)
 * 2. Fetches detailed price breakdown for each order
 * 3. Returns flattened price detail data
 *
 * @param {Object} params - Task parameters
 * @param {Object} config - Template configuration
 * @param {string} accessToken - TikTok Shop access token
 * @param {string} userId - User ID
 * @param {Object} task_logger - Logger instance
 * @returns {Object} { status, data, newRows, message }
 */
export async function processPriceDetailReport(params, config, accessToken, userId, task_logger) {
  const { chunk, startDate, endDate, selectedFields, templateName } = params;
  const shopInfo = chunk.accountsToProcess[0];

  // Get shop cipher (updates shopInfo with shop_cipher if not present)
  await getShopCipher(shopInfo, accessToken, task_logger);
  const shopCipher = shopInfo.shop_cipher;

  task_logger.info(`[TTS PRICE DETAIL] Processing ${templateName} for shop: ${shopInfo.name}`);

  // Field mapping from API response to snake_case output
  const FIELD_MAPPING = {
    // General
    "currency": "currency",
    "total": "total_amount",
    "payment": "payment_amount",
    "net_price_amount": "net_price_amount",
    // SKU Price
    "sku_list_price": "sku_list_price",
    "sku_sale_price": "sku_sale_price",
    "subtotal": "sub_total",
    // Deductions
    "subtotal_deduction_seller": "subtotal_deduction_seller",
    "subtotal_deduction_platform": "subtotal_deduction_platform",
    "voucher_deduction_seller": "voucher_deduction_seller",
    "voucher_deduction_platform": "voucher_deduction_platform",
    // Tax
    "tax_amount": "tax_amount",
    "tax_rate": "tax_rate",
    "subtotal_tax_amount": "subtotal_tax_amount",
    // Shipping
    "shipping_list_price": "original_shipping_fee",
    "shipping_sale_price": "shipping_fee",
    "shipping_fee_deduction_seller": "shipping_seller_discount",
    "shipping_fee_deduction_platform": "shipping_platform_discount",
    "shipping_fee_deduction_platform_voucher": "shipping_platform_voucher_discount",
    // Others
    "cod_fee": "cod_fee",
    "cod_fee_net_amount": "cod_fee_net_amount",
    "sku_gift_original_price": "gift_original_price",
    "sku_gift_net_price": "gift_net_price"
  };

  // PHASE 1: Get list of Order IDs from search
  task_logger.info(`[TTS PRICE DETAIL] Phase 1: Searching for orders...`);

  let orderIds = [];
  let nextPageToken = "";
  let hasMore = true;
  let pageCount = 0;
  const MAX_SEARCH_PAGES = 20;

  try {
    const searchPath = "/order/202309/orders/search";
    const startTimestamp = dateToTimestamp(startDate);
    const endTimestamp = dateToTimestamp(endDate, true);

    while (hasMore && pageCount < MAX_SEARCH_PAGES) {
      pageCount++;

      const queryParams = {
        shop_cipher: String(shopCipher),
        page_size: 100,
        page_token: nextPageToken
      };

      const bodyPayload = {
        create_time_ge: startTimestamp,
        create_time_lt: endTimestamp
      };

      const response = await fetchTiktokShopApi(
        searchPath,
        "POST",
        queryParams,
        bodyPayload,
        accessToken,
        task_logger
      );

      const fetchedOrders = response.orders || response.order_list || [];
      fetchedOrders.forEach(order => orderIds.push(order.id));

      nextPageToken = response.next_page_token;
      hasMore = !!nextPageToken;

      if (hasMore) {
        await sleep(100);
      }

      task_logger.info(`[TTS PRICE DETAIL] Search page ${pageCount}: Found ${fetchedOrders.length} orders`);
    }
  } catch (error) {
    task_logger.error(`[TTS PRICE DETAIL] Phase 1 error: ${error.message}`);
    throw new Error(`Order search failed: ${error.message}`);
  }

  if (orderIds.length === 0) {
    return {
      status: "SUCCESS",
      data: [],
      newRows: 0,
      message: "No orders found in date range"
    };
  }

  task_logger.info(`[TTS PRICE DETAIL] Found ${orderIds.length} orders. Starting price detail fetch...`);

  // PHASE 2: Fetch price details for each order in batches
  const PRICE_DETAIL_VERSION = "202407";
  let detailedRecords = [];
  const BATCH_SIZE = 30; // Process 30 orders at a time

  for (let i = 0; i < orderIds.length; i += BATCH_SIZE) {
    const batchIds = orderIds.slice(i, i + BATCH_SIZE);
    const batchNumber = Math.floor(i / BATCH_SIZE) + 1;
    const totalBatches = Math.ceil(orderIds.length / BATCH_SIZE);

    task_logger.info(`[TTS PRICE DETAIL] Processing batch ${batchNumber}/${totalBatches} (${batchIds.length} orders)`);

    // Fetch price details for each order in the batch
    const batchPromises = batchIds.map(async (orderId) => {
      const path = `/order/${PRICE_DETAIL_VERSION}/orders/${orderId}/price_detail`;
      const queryParams = {
        shop_cipher: String(shopCipher)
      };

      try {
        const response = await fetchTiktokShopApi(
          path,
          "GET",
          queryParams,
          null,
          accessToken,
          task_logger
        );

        // Determine which data structure to use
        let dataToUse = null;
        if (response && response.payment && response.currency) {
          dataToUse = response;
        }

        if (dataToUse) {
          // Apply field mapping
          const mappedRecord = {
            "shop_name": shopInfo.name,
            "order_id": orderId
          };

          // Map each field from API response to snake_case output
          for (const [techKey, friendlyKey] of Object.entries(FIELD_MAPPING)) {
            if (dataToUse.hasOwnProperty(techKey)) {
              mappedRecord[friendlyKey] = dataToUse[techKey];
            }
          }

          return mappedRecord;
        }

        return null;
      } catch (error) {
        task_logger.warn(`[TTS PRICE DETAIL] Error fetching order ${orderId}: ${error.message}`);
        return null;
      }
    });

    // Wait for all promises in the batch to complete
    const batchResults = await Promise.all(batchPromises);

    // Filter out null results and add to records
    const validResults = batchResults.filter(r => r !== null);
    detailedRecords = detailedRecords.concat(validResults);

    task_logger.info(`[TTS PRICE DETAIL] Batch ${batchNumber}: Retrieved ${validResults.length}/${batchIds.length} records`);

    // Delay between batches
    if (i + BATCH_SIZE < orderIds.length) {
      await sleep(500);
    }
  }

  task_logger.info(`[TTS PRICE DETAIL] Completed. Processed ${detailedRecords.length} price detail records`);

  // Return standardized result
  return {
    status: "SUCCESS",
    data: detailedRecords,
    newRows: detailedRecords.length,
    message: `Successfully processed ${orderIds.length} orders into ${detailedRecords.length} price detail records`
  };
}
