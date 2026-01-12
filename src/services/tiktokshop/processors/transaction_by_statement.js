import { fetchTiktokShopApi, fetchAllTiktokShopPages } from '../api.js';
import { formatTimestamp, getShopCipher, dateToTimestamp, sleep } from '../utils.js';

/**
 * Process TikTok Shop Transaction by Statement Report
 * This processor:
 * 1. Fetches all statements in the date range
 * 2. For each statement, fetches detailed transactions
 * 3. Returns flattened transaction data with full breakdown
 *
 * @param {Object} params - Task parameters
 * @param {Object} config - Template configuration
 * @param {string} accessToken - TikTok Shop access token
 * @param {string} userId - User ID
 * @param {Object} task_logger - Logger instance
 * @returns {Object} { status, data, newRows, message }
 */
export async function processTransactionByStatement(params, config, accessToken, userId, task_logger) {
  const { chunk, startDate, endDate, selectedFields, templateName } = params;
  const shopInfo = chunk.accountsToProcess[0];

  // Get shop cipher (updates shopInfo with shop_cipher if not present)
  await getShopCipher(shopInfo, accessToken, task_logger);
  const shopCipher = shopInfo.shop_cipher;

  task_logger.info(`[TTS TRANSACTION STMT] Processing ${templateName} for shop: ${shopInfo.name}`);

  // Field mapping from API response to snake_case output
  const FIELD_MAP = {
    "id": "transaction_id",
    "type": "transaction_type",
    "order_id": "order_id",
    "sku_id": "sku_id",
    "statement_id": "statement_id",
    "transaction_time": "transaction_time",
    "order_create_time": "order_create_time",
    "currency": "currency",
    "settlement_amount": "settlement_amount",
    "revenue_amount": "revenue_amount",
    "shipping_cost_amount": "shipping_cost_amount",
    "fee_tax_amount": "fee_tax_amount",
    "adjustment_amount": "adjustment_amount",
    "subtotal_before_discount_amount": "subtotal_before_discount",
    "seller_discount_amount": "seller_discount",
    "refund_subtotal_before_discount_amount": "refund_subtotal_before_discount",
    "seller_discount_refund_amount": "seller_discount_refund",
    "cod_service_fee_amount": "cod_service_fee",
    "refund_cod_service_fee_amount": "refund_cod_service_fee",
    "actual_shipping_fee_amount": "actual_shipping_fee",
    "shipping_fee_discount_amount": "shipping_fee_discount",
    "customer_paid_shipping_fee_amount": "customer_paid_shipping",
    "return_shipping_fee_amount": "return_shipping_fee",
    "replacement_shipping_fee_amount": "replacement_shipping_fee",
    "exchange_shipping_fee_amount": "exchange_shipping_fee",
    "signature_confirmation_fee_amount": "signature_confirmation_fee",
    "shipping_insurance_fee_amount": "shipping_insurance_fee",
    "return_shipping_label_fee_amount": "return_shipping_label_fee",
    "seller_self_shipping_service_fee_amount": "seller_self_shipping_fee",
    "return_shipping_fee_paid_buyer_amount": "return_shipping_paid_by_buyer",
    "failed_delivery_subsidy_amount": "failed_delivery_subsidy",
    "fbt_free_shipping_fee_amount": "free_shipping_fee",
    "free_return_subsidy_amount": "free_return_subsidy",
    "platform_commission_amount": "platform_commission",
    "referral_fee_amount": "referral_fee",
    "refund_administration_fee_amount": "refund_admin_fee",
    "transaction_fee_amount": "transaction_fee",
    "credit_card_handling_fee_amount": "credit_card_handling_fee",
    "affiliate_commission_amount": "affiliate_commission",
    "affiliate_commission_amount_before_pit": "affiliate_commission_before_pit",
    "affiliate_partner_commission_amount": "affiliate_partner_commission",
    "affiliate_ads_commission_amount": "affiliate_ads_commission",
    "sfp_service_fee_amount": "sfp_service_fee",
    "live_specials_fee_amount": "live_specials_fee",
    "bonus_cashback_service_fee_amount": "bonus_cashback_fee",
    "mall_service_fee_amount": "mall_service_fee",
    "voucher_xtra_service_fee_amount": "voucher_xtra_fee",
    "flash_sales_service_fee_amount": "flash_sales_fee",
    "cofunded_promotion_service_fee_amount": "cofunded_promotion_fee",
    "pre_order_service_fee_amount": "pre_order_fee",
    "tsp_commission_amount": "tsp_commission",
    "dt_handling_fee_amount": "dt_handling_fee",
    "epr_pob_service_fee_amount": "epr_pob_fee",
    "fee_per_item_sold_amount": "fee_per_item_sold",
    "seller_paylater_handling_fee_amount": "seller_paylater_fee",
    "cofunded_creator_bonus_amount": "cofunded_creator_bonus",
    "dynamic_commission_amount": "dynamic_commission",
    "external_affiliate_marketing_fee_amount": "external_affiliate_fee",
    "vn_fix_infrastructure_fee": "vn_fix_infrastructure_fee",
    "affiliate_commission_deposit": "affiliate_commission_deposit",
    "affiliate_commission_release": "affiliate_commission_release",
    "tap_shop_ads_commission": "tap_shop_ads_commission",
    "shipping_fee_guarantee_service_fee": "shipping_guarantee_fee",
    "installation_service_fee": "installation_service_fee",
    "campaign_resource_fee": "campaign_resource_fee",
    "vat_amount": "vat_amount",
    "import_vat_amount": "import_vat",
    "customs_duty_amount": "customs_duty",
    "customs_clearance_amount": "customs_clearance",
    "sst_amount": "sst_amount",
    "gst_amount": "gst_amount",
    "iva_amount": "iva_amount",
    "isr_amount": "isr_amount",
    "anti_dumping_duty_amount": "anti_dumping_duty",
    "local_vat_amount": "local_vat",
    "pit_amount": "pit_amount"
  };

  const fmtDate = (ts) => formatTimestamp(ts);

  // PHASE 1: Get list of Statement IDs
  task_logger.info(`[TTS TRANSACTION STMT] Phase 1: Fetching statements...`);

  let statementIds = [];

  try {
    const path = "/finance/202309/statements";
    const startTimestamp = dateToTimestamp(startDate);
    const endTimestamp = dateToTimestamp(endDate, true);

    const queryParams = {
      shop_cipher: String(shopCipher),
      page_size: 50,
      statement_time_ge: startTimestamp,
      statement_time_lt: endTimestamp,
      sort_field: "statement_time",
      sort_order: "ASC"
    };

    const statements = await fetchAllTiktokShopPages(
      path,
      queryParams,
      accessToken,
      task_logger,
      20 // max 20 pages
    );

    statementIds = statements.map(s => s.id);

    task_logger.info(`[TTS TRANSACTION STMT] Found ${statementIds.length} statements`);

  } catch (error) {
    task_logger.error(`[TTS TRANSACTION STMT] Phase 1 error: ${error.message}`);
    throw new Error(`Statement fetch failed: ${error.message}`);
  }

  if (statementIds.length === 0) {
    return {
      status: "SUCCESS",
      data: [],
      newRows: 0,
      message: "No statements found in date range"
    };
  }

  // PHASE 2: Fetch transactions for each statement
  task_logger.info(`[TTS TRANSACTION STMT] Phase 2: Fetching transactions...`);

  const API_VERSION = "202501";
  const BATCH_SIZE = 10; // Process 10 statements at a time
  let allRecords = [];

  for (let i = 0; i < statementIds.length; i += BATCH_SIZE) {
    const batchIds = statementIds.slice(i, i + BATCH_SIZE);
    const batchNumber = Math.floor(i / BATCH_SIZE) + 1;
    const totalBatches = Math.ceil(statementIds.length / BATCH_SIZE);

    task_logger.info(`[TTS TRANSACTION STMT] Processing batch ${batchNumber}/${totalBatches} (${batchIds.length} statements)`);

    // Fetch transactions for each statement in the batch
    for (const stmtId of batchIds) {
      const path = `/finance/${API_VERSION}/statements/${stmtId}/statement_transactions`;
      const queryParams = {
        shop_cipher: String(shopCipher),
        sort_field: 'order_create_time',
        sort_order: 'ASC'
      };

      let retryCount = 0;
      let success = false;

      while (retryCount < 3 && !success) {
        try {
          if (retryCount > 0) {
            const retryDelay = 3000 * retryCount;
            task_logger.warn(`[TTS TRANSACTION STMT] Retry ${retryCount} for statement ${stmtId}, waiting ${retryDelay}ms`);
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

          // Handle flexible response structure
          const transactions = response.transactions || response.statement_transactions || [];
          const currency = response.currency || "";

          transactions.forEach(txn => {
            let flatRecord = {
              "shop_name": shopInfo.name,
              "statement_id": stmtId,
              "currency": currency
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
                    // Format timestamps
                    if (key.includes('time') && typeof sourceObj[key] === 'number') {
                      flatRecord[mappedKey] = fmtDate(sourceObj[key]);
                    } else {
                      flatRecord[mappedKey] = sourceObj[key];
                    }
                  }
                }
              }
            };

            mapFields(txn);
            allRecords.push(flatRecord);
          });

        } catch (error) {
          if (error.message && error.message.includes("429")) {
            // Rate limit error, retry
            success = false;
            task_logger.warn(`[TTS TRANSACTION STMT] Rate limit hit for statement ${stmtId}`);
          } else {
            // Other error, log and skip
            task_logger.error(`[TTS TRANSACTION STMT] Error fetching statement ${stmtId}: ${error.message}`);
            retryCount = 3; // Break retry loop
          }
        }

        retryCount++;
      }

      // Small delay between statements
      await sleep(200);
    }

    // Longer delay between batches
    if (i + BATCH_SIZE < statementIds.length) {
      task_logger.info(`[TTS TRANSACTION STMT] Batch complete. Waiting 5s before next batch...`);
      await sleep(5000);
    }
  }

  task_logger.info(`[TTS TRANSACTION STMT] Completed. Processed ${allRecords.length} transaction records`);

  // Return standardized result
  return {
    status: "SUCCESS",
    data: allRecords,
    newRows: allRecords.length,
    message: `Successfully processed ${statementIds.length} statements into ${allRecords.length} transaction records`
  };
}
