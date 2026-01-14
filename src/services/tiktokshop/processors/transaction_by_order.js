import { fetchTiktokShopApi } from '../api.js';
import { formatTimestamp, getShopCipher, dateToTimestamp, sleep } from '../utils.js';

/**
 * Process TikTok Shop Transaction by Order Report (V202501)
 * This processor:
 * 1. Searches for orders in the date range
 * 2. Fetches transaction details for each order
 * 3. Returns flattened transaction data with SKU-level breakdown
 *
 * @param {Object} params - Task parameters
 * @param {Object} config - Template configuration
 * @param {string} accessToken - TikTok Shop access token
 * @param {string} userId - User ID
 * @param {Object} task_logger - Logger instance
 * @returns {Object} { status, data, newRows, message }
 */
export async function processTransactionByOrder(params, config, accessToken, userId, task_logger) {
  const { chunk, startDate, endDate, selectedFields, templateName } = params;
  const shopInfo = chunk.accountsToProcess[0];

  // Get shop cipher (updates shopInfo with shop_cipher if not present)
  await getShopCipher(shopInfo, accessToken, task_logger);
  const shopCipher = shopInfo.shop_cipher;

  task_logger.info(`[TTS TRANSACTION] Processing ${templateName} for shop: ${shopInfo.name}`);

  // Field mapping from API response to snake_case output
  const FIELD_MAP = {
    "order_id": "order_id",
    "currency": "currency",
    "sku_id": "sku_id",
    "sku_name": "sku_name",
    "product_name": "product_name",
    "quantity": "quantity",
    "statement_id": "statement_id",
    "settlement_amount": "settlement_amount",
    "revenue_amount": "revenue_amount",
    "shipping_cost_amount": "shipping_cost_amount",
    "fee_tax_amount": "fee_tax_amount",
    "subtotal_before_discount_amount": "subtotal_before_discount",
    "seller_discount_amount": "seller_discount",
    "refund_subtotal_before_discount_amount": "refund_subtotal_before_discount",
    "seller_discount_refund_amount": "refund_seller_discount",
    "actual_shipping_fee_amount": "actual_shipping_fee",
    "shipping_fee_discount_amount": "shipping_fee_discount",
    "customer_paid_shipping_fee_amount": "customer_paid_shipping",
    "return_shipping_fee_amount": "return_shipping_fee",
    "platform_shipping_fee_discount_amount": "platform_shipping_discount",
    "seller_shipping_fee_discount_amount": "seller_shipping_discount",
    "platform_commission_amount": "platform_commission",
    "affiliate_commission_amount": "affiliate_commission",
    "transaction_fee_amount": "transaction_fee",
    "sfp_service_fee_amount": "sfp_service_fee",
    "vat_amount": "vat_amount",
    "wht_amount": "wht_amount"
  };

  const fmtDate = (ts) => formatTimestamp(ts);

  // PHASE 1: Get list of Order IDs from search
  task_logger.info(`[TTS TRANSACTION] Phase 1: Searching for orders...`);

  let orderIds = [];
  let orderUpdateTimeMap = new Map();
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
        update_time_ge: startTimestamp,
        update_time_lt: endTimestamp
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

      fetchedOrders.forEach(order => {
        orderIds.push(order.id);
        orderUpdateTimeMap.set(order.id, order.update_time);
      });

      nextPageToken = response.next_page_token;
      hasMore = !!nextPageToken;

      if (hasMore) {
        await sleep(100);
      }

      task_logger.info(`[TTS TRANSACTION] Search page ${pageCount}: Found ${fetchedOrders.length} orders`);
    }
  } catch (error) {
    task_logger.error(`[TTS TRANSACTION] Phase 1 error: ${error.message}`);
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

  task_logger.info(`[TTS TRANSACTION] Found ${orderIds.length} orders. Starting transaction fetch...`);

  // PHASE 2: Fetch transaction details for each order
  const API_VERSION = "202501";
  let allRecords = [];
  const BATCH_SIZE = 5; // Process 5 orders at a time

  for (let i = 0; i < orderIds.length; i += BATCH_SIZE) {
    const batchIds = orderIds.slice(i, i + BATCH_SIZE);
    const batchNumber = Math.floor(i / BATCH_SIZE) + 1;
    const totalBatches = Math.ceil(orderIds.length / BATCH_SIZE);

    task_logger.info(`[TTS TRANSACTION] Processing batch ${batchNumber}/${totalBatches} (${batchIds.length} orders)`);

    // Fetch transactions for each order in the batch
    for (const orderId of batchIds) {
      const path = `/finance/${API_VERSION}/orders/${orderId}/statement_transactions`;
      const queryParams = {
        shop_cipher: String(shopCipher)
      };

      let retryCount = 0;
      let success = false;

      while (retryCount < 3 && !success) {
        try {
          if (retryCount > 0) {
            const retryDelay = 2000 + (retryCount * 2000);
            task_logger.warn(`[TTS TRANSACTION] Retry ${retryCount} for order ${orderId}, waiting ${retryDelay}ms`);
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

          if (response && response.order_id) {
            const skuTxns = response.sku_transactions || [];

            skuTxns.forEach(txn => {
              let flatRecord = {
                "shop_name": shopInfo.name,
                "order_id": response.order_id,
                "order_create_time": fmtDate(response.order_create_time),
                "order_update_time": fmtDate(orderUpdateTimeMap.get(response.order_id)),
                "currency": response.currency
              };

              // Recursive function to map nested fields
              const mapFields = (sourceObj) => {
                if (!sourceObj) return;
                for (const key in sourceObj) {
                  if (typeof sourceObj[key] === 'object' && sourceObj[key] !== null) {
                    mapFields(sourceObj[key]);
                  } else {
                    const mappedKey = FIELD_MAP[key];
                    if (mappedKey) {
                      flatRecord[mappedKey] = sourceObj[key];
                    }
                  }
                }
              };

              mapFields(txn);
              allRecords.push(flatRecord);
            });
          }

        } catch (error) {
          if (error.message && error.message.includes("429")) {
            // Rate limit error, retry
            success = false;
            task_logger.warn(`[TTS TRANSACTION] Rate limit hit for order ${orderId}`);
          } else {
            // Other error, skip this order
            task_logger.error(`[TTS TRANSACTION] Error fetching order ${orderId}: ${error.message}`);
            retryCount = 3; // Break retry loop
          }
        }

        retryCount++;
      }

      // Small delay between individual orders
      await sleep(200);
    }

    // Random delay between batches (1-2 seconds)
    if (i + BATCH_SIZE < orderIds.length) {
      const randomDelay = 1000 + Math.floor(Math.random() * 1000);
      task_logger.info(`[TTS TRANSACTION] Batch complete. Waiting ${randomDelay}ms before next batch...`);
      await sleep(randomDelay);
    }
  }

  task_logger.info(`[TTS TRANSACTION] Completed. Processed ${allRecords.length} transaction records`);

  // Return standardized result
  return {
    status: "SUCCESS",
    data: allRecords,
    newRows: allRecords.length,
    message: `Successfully processed ${orderIds.length} orders into ${allRecords.length} transaction records`
  };
}
