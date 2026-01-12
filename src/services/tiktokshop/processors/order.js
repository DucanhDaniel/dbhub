import { fetchAllTiktokShopPagesPost } from '../api.js';
import { formatTimestamp, getShopCipher } from '../utils.js';

/**
 * Process TikTok Shop Order Report
 * Supports 3 types:
 * - TTS_ORDER_REPORT: Summary (1 row per order)
 * - TTS_ORDER_ITEM_REPORT: Detail (1 row per item)
 * - TTS_ORDER_FULL_REPORT: Full detail with primary row flag
 *
 * @param {Object} params - Task parameters
 * @param {Object} config - Template configuration
 * @param {string} accessToken - TikTok Shop access token
 * @param {string} userId - User ID
 * @param {Object} task_logger - Logger instance
 * @returns {Object} { status, data, newRows, message }
 */
export async function processOrderReport(params, config, accessToken, userId, task_logger) {
  const { chunk, startDate, endDate, selectedFields, templateName } = params;
  const shopInfo = chunk.accountsToProcess[0];

  // Get shop cipher (updates shopInfo with shop_cipher if not present)
  await getShopCipher(shopInfo, accessToken, task_logger);
  const shopCipher = shopInfo.shop_cipher;

  task_logger.info(`[TTS ORDER] Processing ${templateName} for shop: ${shopInfo.name}`);

  // Helper function to format date safely
  const fmtDate = (ts) => formatTimestamp(ts);

  // Fetch all orders with pagination
  let allOrders = [];

  try {
    const path = "/order/202309/orders/search";
    const queryParams = {
      shop_cipher: String(shopCipher),
      page_size: 50
    };

    // Body payload with date filters
    const bodyPayload = {
      create_time_ge: Math.floor(new Date(startDate).getTime() / 1000),
      create_time_lt: Math.floor(new Date(endDate + 'T23:59:59').getTime() / 1000)
    };

    task_logger.info(`[TTS ORDER] Fetching orders from ${startDate} to ${endDate}`);

    // Use pagination helper
    allOrders = await fetchAllTiktokShopPagesPost(
      path,
      queryParams,
      bodyPayload,
      accessToken,
      task_logger,
      100 // max 100 pages
    );

    task_logger.info(`[TTS ORDER] Fetched ${allOrders.length} orders`);

  } catch (error) {
    task_logger.error(`[TTS ORDER] Error fetching orders: ${error.message}`);
    throw error;
  }

  if (allOrders.length === 0) {
    return {
      status: "SUCCESS",
      data: [],
      newRows: 0,
      message: "No orders found in date range"
    };
  }

  // Process and flatten data
  let flattenedData = [];

  allOrders.forEach(order => {
    // 1. Extract nested objects safely
    const p = order.payment || {};
    const r = order.recipient_address || {};

    // Parse address details
    let region = r.region_code || "";
    let city = r.post_town || "";
    let district = "";

    if (r.district_info && Array.isArray(r.district_info)) {
      r.district_info.forEach(d => {
        if (d.address_level_name === "State" || d.address_level === "L1") {
          region = d.address_name;
        }
        if (d.address_level_name === "City" || d.address_level === "L2") {
          city = d.address_name;
        }
        if (d.address_level_name === "District" || d.address_level === "L3") {
          district = d.address_name;
        }
      });
    }

    // 2. Build common info object (master data for the order)
    const commonInfo = {
      "shop_name": shopInfo.name,
      "order_id": String(order.id || ""),
      "order_status": order.status,
      "order_type": order.order_type,
      "is_cod": order.is_cod,
      "buyer_uid": String(order.user_id || ""),
      "buyer_name": r.name || order.buyer_email?.split('@')[0] || "",
      "buyer_message": order.buyer_message,
      "cancel_reason": order.cancel_reason,

      // Time fields
      "created_time": fmtDate(order.create_time),
      "paid_time": fmtDate(order.paid_time),
      "rts_time": fmtDate(order.rts_time),
      "shipped_time": fmtDate(order.shipped_time),
      "delivered_time": fmtDate(order.delivery_time),
      "completed_time": fmtDate(order.complete_time),
      "cancelled_time": fmtDate(order.cancel_time),
      "updated_time": fmtDate(order.update_time),

      // SLA fields
      "rts_sla_time": fmtDate(order.rts_sla_time),
      "tts_sla_time": fmtDate(order.tts_sla_time),
      "delivery_sla_time": fmtDate(order.delivery_sla_time),
      "cancel_sla_time": fmtDate(order.cancel_order_sla_time),
      "auto_cancel_time": fmtDate(order.auto_cancel_time),

      // Financial fields
      "currency": p.currency,
      "total_amount": p.total_amount,
      "sub_total": p.sub_total,
      "order_original_price": p.original_total_product_price,
      "payment_method": order.payment_method_name,
      "shipping_fee": p.shipping_fee,
      "original_shipping_fee": p.original_shipping_fee,
      "tax_amount": p.tax,
      "product_tax": p.product_tax,
      "shipping_tax": p.shipping_fee_tax,
      "small_order_fee": p.small_order_fee,
      "retail_delivery_fee": p.retail_delivery_fee,
      "insurance_fee": (Number(p.shipping_insurance_fee || 0) + Number(p.item_insurance_fee || 0)),
      "seller_discount": p.seller_discount,
      "platform_discount": p.platform_discount,
      "shipping_seller_discount": p.shipping_fee_seller_discount,
      "shipping_platform_discount": p.shipping_fee_platform_discount,

      // Shipping & recipient fields
      "fulfillment_type": order.fulfillment_type,
      "delivery_type": order.delivery_type,
      "delivery_option": order.delivery_option_name,
      "shipping_provider": order.shipping_provider,
      "tracking_number": String(order.tracking_number || ""),
      "warehouse_id": order.warehouse_id,
      "recipient_name": r.name,
      "recipient_phone": r.phone_number,
      "full_address": r.full_address,
      "postal_code": r.postal_code,
      "region_state": region,
      "city_town": city,
      "district": district
    };
    // console.log("config.type = ", config.type);
    // 3. Handle different report types
    if (order.id === "580169234976442235")
      console.log(order.line_items);
    if (config.type === "TTS_ORDER_REPORT") {
      // Summary report: 1 row per order
      const itemSummary = (order.line_items || [])
        .map(i => `${i.product_name} (x${i.quantity || 1})`)
        .join("; ");

      flattenedData.push({
        ...commonInfo,
        "item_summary": itemSummary
      });

    } else {
      // Detail reports: TTS_ORDER_FULL_REPORT or TTS_ORDER_ITEM_REPORT
      if (order.line_items && order.line_items.length > 0) {
        order.line_items.forEach((item, index) => {
          const itemRow = {
            ...commonInfo,
            // row_idx (1-based index for better readability in database)
            "row_idx": index + 1,

            // Item details
            "product_name": item.product_name,
            "sku_name": item.sku_name,
            "seller_sku": item.seller_sku,
            "quantity": item.quantity || 1,
            "item_status": item.display_status,
            "item_sale_price": item.sale_price,
            "item_original_price": item.original_price,
            "item_platform_disc": item.platform_discount,
            "item_seller_disc": item.seller_discount,
            "product_id": String(item.product_id),
            "sku_id": String(item.sku_id),
            "package_id": String(item.package_id || ""),
            "package_status": item.package_status,
            "item_cancel_reason": item.cancel_reason,
            "sku_image": item.sku_image || ""
          };

          flattenedData.push(itemRow);
        });
      } else {
        // Edge case: order with no items
        flattenedData.push({
          ...commonInfo,
          "is_primary_row": true,
          "product_name": null
        });
      }
    }
  });

  task_logger.info(`[TTS ORDER] Processed ${flattenedData.length} rows`);

  // Return standardized result
  return {
    status: "SUCCESS",
    data: flattenedData,
    newRows: flattenedData.length,
    message: `Successfully processed ${allOrders.length} orders into ${flattenedData.length} rows`
  };
}
