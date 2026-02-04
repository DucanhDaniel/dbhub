import { fetchAllTiktokShopPages } from '../api.js';
import { formatTimestamp, getShopCipher, dateToTimestamp } from '../utils.js';

/**
 * Process TikTok Shop Transaction Aggregate Report
 * This processor:
 * 1. Fetches all raw transactions in the date range
 * 2. Aggregates transactions by order_id
 * 3. Returns summarized financial data per order
 *
 * @param {Object} params - Task parameters
 * @param {Object} config - Template configuration
 * @param {string} accessToken - TikTok Shop access token
 * @param {string} userId - User ID
 * @param {Object} task_logger - Logger instance
 * @returns {Object} { status, data, newRows, message }
 */
export async function processTransactionAggregateReport(params, config, accessToken, userId, task_logger) {
  const { chunk, startDate, endDate, selectedFields, templateName } = params;
  const shopInfo = chunk.accountsToProcess[0];

  // Get shop cipher (updates shopInfo with shop_cipher if not present)
  await getShopCipher(shopInfo, accessToken, task_logger);
  const shopCipher = shopInfo.shop_cipher;

  task_logger.info(`[TTS TRANSACTION AGG] Processing ${templateName} for shop: ${shopInfo.name}`);

  // PHASE 1: Fetch all raw transactions
  task_logger.info(`[TTS TRANSACTION AGG] Phase 1: Fetching transactions...`);

  let allRawTransactions = [];

  try {
    const path = "/finance/202309/transactions";
    const startTimestamp = dateToTimestamp(startDate);
    const endTimestamp = dateToTimestamp(endDate, true);

    const queryParams = {
      shop_cipher: String(shopCipher),
      page_size: 50,
      transaction_time_ge: startTimestamp,
      transaction_time_lt: endTimestamp,
      sort_field: "transaction_time",
      sort_order: "ASC"
    };

    // Use pagination helper (max 50 pages = ~2500 transactions)
    allRawTransactions = await fetchAllTiktokShopPages(
      path,
      queryParams,
      accessToken,
      task_logger,
      50
    );

    task_logger.info(`[TTS TRANSACTION AGG] Fetched ${allRawTransactions.length} raw transactions`);

  } catch (error) {
    task_logger.error(`[TTS TRANSACTION AGG] Error fetching transactions: ${error.message}`);
    throw new Error(`Transaction fetch failed: ${error.message}`);
  }

  if (allRawTransactions.length === 0) {
    return {
      status: "SUCCESS",
      data: [],
      newRows: 0,
      message: "No transactions found in date range"
    };
  }

  // PHASE 2: Aggregate transactions by order_id
  task_logger.info(`[TTS TRANSACTION AGG] Phase 2: Aggregating by order...`);

  const orderMap = new Map();
  const allTypesFound = new Set(); // For debugging transaction types

  allRawTransactions.forEach(txn => {
    const orderId = txn.related_order_id || txn.order_id;

    // Skip transactions not associated with a specific order
    if (!orderId || orderId === "0") return;

    if (!orderMap.has(orderId)) {
      orderMap.set(orderId, {
        "shop_name": shopInfo.name,
        "order_id": orderId,
        "revenue_settled": 0,
        "settlement_amount": 0,
        "platform_commission": 0,
        "transaction_fee": 0,
        "affiliate_commission": 0,
        "sfp_service_fee": 0,
        "shipping_fee_deduction": 0,
        "other_fees": 0,
        "types_seen": new Set()
      });
    }

    const entry = orderMap.get(orderId);
    const amount = parseFloat(txn.amount) || 0;
    const type = parseInt(txn.transaction_type);

    allTypesFound.add(type);
    entry.types_seen.add(type);

    // Transaction type mapping
    // NOTE: This mapping is based on common patterns and may need adjustment
    // based on actual API documentation and testing
    switch (type) {
      case 1: // Order Payment (Revenue)
        entry.revenue_settled += amount;
        break;
      case 2: // Platform Discount (Usually refunded to seller)
        entry.revenue_settled += amount;
        break;
      case 6: // Transaction Fee
        entry.transaction_fee += amount;
        break;
      case 14: // Affiliate Commission
        entry.affiliate_commission += amount;
        break;
      case 3: // Shipping Fee (Usually negative if deducted)
        entry.shipping_fee_deduction += amount;
        break;
      case 5: // Platform Commission
        entry.platform_commission += amount;
        break;
      case 10: // SFP Service Fee
        entry.sfp_service_fee += amount;
        break;
      default:
        entry.other_fees += amount;
    }

    // Total settlement amount for this order
    entry.settlement_amount += amount;
  });

  // Log all transaction types found for debugging/mapping purposes
  task_logger.info(`[TTS TRANSACTION AGG] Transaction types found: ${Array.from(allTypesFound).join(', ')}`);

  // PHASE 3: Flatten data for output
  const dataToWrite = Array.from(orderMap.values()).map(row => {
    // Convert Set of types to comma-separated string for debugging
    row.transaction_types_found = Array.from(row.types_seen).join(', ');
    delete row.types_seen;
    return row;
  });

  task_logger.info(`[TTS TRANSACTION AGG] Aggregated into ${dataToWrite.length} orders`);

  // Return standardized result
  return {
    status: "SUCCESS",
    data: dataToWrite,
    newRows: dataToWrite.length,
    message: `Successfully aggregated ${allRawTransactions.length} transactions into ${dataToWrite.length} orders`
  };
}
