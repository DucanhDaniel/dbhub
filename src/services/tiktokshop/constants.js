// Storage key for TikTok Shop list cache
export const TIKTOK_SHOP_LIST_CACHE_KEY = 'tiktok_shop_authorized_shops_list';

// Mapping từ tên có dấu cách sang snake_case cho các template TikTok Shop
// Tổ chức theo key lớn là tên template để dễ truy vấn
export const TTS_TEMPLATE_FIELD_MAPPINGS = {
  // Template: Báo cáo Đơn hàng (Đầy đủ - Có cờ lọc)
  "TTS_ORDER_FULL_REPORT": {
    "Row Index": "row_idx",
    "Is Primary Row": "is_primary_row",
    "Order ID": "order_id",
    "Order Status": "order_status",
    "Order Type": "order_type",
    "shop_name": "shop_name",
    "Created Time": "created_time",
    "Paid Time": "paid_time",
    "RTS Time": "rts_time",
    "Shipped Time": "shipped_time",
    "Delivered Time": "delivered_time",
    "Completed Time": "completed_time",
    "Cancelled Time": "cancelled_time",
    "Updated Time": "updated_time",
    "RTS SLA Time": "rts_sla_time",
    "TTS SLA Time": "tts_sla_time",
    "Delivery SLA Time": "delivery_sla_time",
    "Cancel SLA Time": "cancel_sla_time",
    "Auto Cancel Time": "auto_cancel_time",
    "Currency": "currency",
    "Total Amount": "total_amount",
    "Sub Total": "sub_total",
    "Order Original Price": "order_original_price",
    "Payment Method": "payment_method",
    "Is COD?": "is_cod",
    "Shipping Fee": "shipping_fee",
    "Original Shipping Fee": "original_shipping_fee",
    "Tax Amount": "tax_amount",
    "Product Tax": "product_tax",
    "Shipping Tax": "shipping_tax",
    "Small Order Fee": "small_order_fee",
    "Retail Delivery Fee": "retail_delivery_fee",
    "Insurance Fee": "insurance_fee",
    "Seller Discount": "seller_discount",
    "Platform Discount": "platform_discount",
    "Shipping Seller Discount": "shipping_seller_discount",
    "Shipping Platform Discount": "shipping_platform_discount",
    "Fulfillment Type": "fulfillment_type",
    "Delivery Type": "delivery_type",
    "Delivery Option": "delivery_option",
    "Shipping Provider": "shipping_provider",
    "Tracking Number": "tracking_number",
    "Warehouse ID": "warehouse_id",
    "Buyer UID": "buyer_uid",
    "Buyer Name": "buyer_name",
    "Buyer Message": "buyer_message",
    "Recipient Name": "recipient_name",
    "Recipient Phone": "recipient_phone",
    "Full Address": "full_address",
    "Postal Code": "postal_code",
    "Region/State": "region_state",
    "City/Town": "city_town",
    "District": "district",
    "Product Name": "product_name",
    "SKU Name": "sku_name",
    "Seller SKU": "seller_sku",
    "Quantity": "quantity",
    "Item Status": "item_status",
    "Item Sale Price": "item_sale_price",
    "Item Original Price": "item_original_price",
    "Item Platform Disc.": "item_platform_disc",
    "Item Seller Disc.": "item_seller_disc",
    "Product ID": "product_id",
    "SKU ID": "sku_id",
    "Package ID": "package_id",
    "Package Status": "package_status",
    "Item Cancel Reason": "item_cancel_reason",
    "SKU Image (H.ảnh)": "sku_image"
  },

  // Template: Báo cáo Đơn hàng (Tổng hợp 1 dòng/đơn)
  "TTS_ORDER_REPORT": {
    "Order ID": "order_id",
    "Status": "status",
    "Order Type": "order_type",
    "Buyer UID": "buyer_uid",
    "Item Summary (Tóm tắt SP)": "item_summary",
    "Created Time": "created_time",
    "Paid Time": "paid_time",
    "Shipped Time": "shipped_time",
    "Delivered Time": "delivered_time",
    "Completed Time": "completed_time",
    "Total Amount": "total_amount",
    "Product Original Price": "product_original_price",
    "Shipping Fee": "shipping_fee",
    "Seller Discount": "seller_discount",
    "Platform Discount": "platform_discount",
    "Payment Method": "payment_method"
  },

  // Template: Báo cáo Đơn hàng (Chi tiết 1 dòng/SP)
  "TTS_ORDER_ITEM_REPORT": {
    "Row Index": "row_idx",
    "Product Name": "product_name",
    "SKU Name": "sku_name",
    "Seller SKU": "seller_sku",
    "Quantity": "quantity",
    "Item Sale Price": "item_sale_price",
    "Item Status": "item_status",
    "Order ID": "order_id",
    "Status": "status",
    "Created Time": "created_time",
    "Total Amount": "total_amount"
  },

  // Template: Báo cáo Quyết toán (Settlements)
  "TTS_FINANCE_SETTLEMENT": {
    "Settlement ID": "settlement_id",
    "Payment ID": "payment_id",
    "Status": "status",
    "shop_name": "shop_name",
    "Statement Time": "statement_time",
    "Paid Time": "paid_time",
    "Settlement Amount": "settlement_amount",
    "Currency": "currency",
    "Revenue Amount": "revenue_amount",
    "Fee Amount": "fee_amount",
    "Adjustment Amount": "adjustment_amount",
    "Shipping Cost Amount": "shipping_cost_amount",
    "Net Sales Amount": "net_sales_amount",
    "Bank Account (Masked)": "bank_account_masked",
    "Bank Name": "bank_name"
  },

  // Template: Báo cáo Giao dịch theo Kỳ Quyết toán (Transaction by Statement)
  "TTS_TRANSACTION_BY_STATEMENT": {
    "Statement ID": "statement_id",
    "Order ID": "order_id",
    "SKU ID": "sku_id",
    "Transaction ID": "transaction_id",
    "shop_name": "shop_name",
    "Transaction Type": "transaction_type",
    "Transaction Time": "transaction_time",
    "Order Create Time": "order_create_time",
    "Currency": "currency",
    "Settlement Amount": "settlement_amount",
    "Revenue Amount": "revenue_amount",
    "Shipping Cost Amount": "shipping_cost_amount",
    "Fee & Tax Amount": "fee_tax_amount",
    "Adjustment Amount": "adjustment_amount",
    "Subtotal Before Disc.": "subtotal_before_disc",
    "Refund Subtotal Before Disc.": "refund_subtotal_before_disc",
    "Seller Discount": "seller_discount",
    "Seller Discount Refund": "seller_discount_refund",
    "COD Service Fee": "cod_service_fee",
    "Refund COD Service Fee": "refund_cod_service_fee",
    "Actual Shipping Fee": "actual_shipping_fee",
    "Shipping Fee Discount": "shipping_fee_discount",
    "Customer Paid Shipping": "customer_paid_shipping",
    "Return Shipping Fee": "return_shipping_fee",
    "Replacement Shipping Fee": "replacement_shipping_fee",
    "Exchange Shipping Fee": "exchange_shipping_fee",
    "Signature Confirmation Fee": "signature_confirmation_fee",
    "Shipping Insurance Fee": "shipping_insurance_fee",
    "Return Shipping Label Fee": "return_shipping_label_fee",
    "Seller Self Shipping Fee": "seller_self_shipping_fee",
    "Return Shipping Paid by Buyer": "return_shipping_paid_by_buyer",
    "Failed Delivery Subsidy": "failed_delivery_subsidy",
    "Free Shipping Fee": "free_shipping_fee",
    "Free Return Subsidy": "free_return_subsidy",
    "Platform Commission": "platform_commission",
    "Referral Fee": "referral_fee",
    "Refund Admin Fee": "refund_admin_fee",
    "Transaction Fee": "transaction_fee",
    "Credit Card Handling Fee": "credit_card_handling_fee",
    "Affiliate Commission": "affiliate_commission",
    "Affiliate Com. Before PIT": "affiliate_com_before_pit",
    "Affiliate Partner Com.": "affiliate_partner_com",
    "Affiliate Ads Com.": "affiliate_ads_com",
    "SFP Service Fee": "sfp_service_fee",
    "Live Specials Fee": "live_specials_fee",
    "Bonus Cashback Fee": "bonus_cashback_fee",
    "Mall Service Fee": "mall_service_fee",
    "Voucher Xtra Fee": "voucher_xtra_fee",
    "Flash Sales Fee": "flash_sales_fee",
    "Cofunded Promotion Fee": "cofunded_promotion_fee",
    "Pre-order Fee": "pre_order_fee",
    "TSP Commission": "tsp_commission",
    "DT Handling Fee": "dt_handling_fee",
    "EPR POB Fee": "epr_pob_fee",
    "Fee Per Item Sold": "fee_per_item_sold",
    "Seller Paylater Fee": "seller_paylater_fee",
    "Cofunded Creator Bonus": "cofunded_creator_bonus",
    "Dynamic Commission": "dynamic_commission",
    "External Affiliate Fee": "external_affiliate_fee",
    "VN Fix Infrastructure Fee": "vn_fix_infrastructure_fee",
    "Affiliate Com. Deposit": "affiliate_com_deposit",
    "Affiliate Com. Release": "affiliate_com_release",
    "Tap Shop Ads Com.": "tap_shop_ads_com",
    "Shipping Guarantee Fee": "shipping_guarantee_fee",
    "Installation Service Fee": "installation_service_fee",
    "Campaign Resource Fee": "campaign_resource_fee",
    "VAT Amount": "vat_amount",
    "Import VAT": "import_vat",
    "Customs Duty": "customs_duty",
    "Customs Clearance": "customs_clearance",
    "SST Amount": "sst_amount",
    "GST Amount": "gst_amount",
    "IVA Amount": "iva_amount",
    "ISR Amount": "isr_amount",
    "Anti-dumping Duty": "anti_dumping_duty",
    "Local VAT": "local_vat",
    "PIT Amount": "pit_amount"
  },

  // Template: Báo cáo Giao dịch theo Đơn hàng (Transaction by Order)
  "TTS_TRANSACTION_BY_ORDER_V202501": {
    "Order ID": "order_id",
    "SKU ID": "sku_id",
    "Statement ID": "statement_id",
    "shop_name": "shop_name",
    "Product Name": "product_name",
    "SKU Name": "sku_name",
    "Quantity": "quantity",
    "Order Create Time": "order_create_time",
    "Order Update Time": "order_update_time",
    "Currency": "currency",
    "Settlement Amount": "settlement_amount",
    "Revenue Amount": "revenue_amount",
    "Shipping Cost Amount": "shipping_cost_amount",
    "Fee & Tax Amount": "fee_tax_amount",
    "Subtotal Before Disc.": "subtotal_before_disc",
    "Seller Discount": "seller_discount",
    "Refund Subtotal Before Disc.": "refund_subtotal_before_disc",
    "Refund Seller Discount": "refund_seller_discount",
    "Actual Shipping Fee": "actual_shipping_fee",
    "Shipping Fee Discount": "shipping_fee_discount",
    "Customer Paid Shipping": "customer_paid_shipping",
    "Return Shipping Fee": "return_shipping_fee",
    "Platform Shipping Disc.": "platform_shipping_disc",
    "Seller Shipping Disc.": "seller_shipping_disc",
    "Platform Commission": "platform_commission",
    "Affiliate Commission": "affiliate_commission",
    "Transaction Fee": "transaction_fee",
    "SFP Service Fee": "sfp_service_fee",
    "Free Shipping Fee": "free_shipping_fee",
    "Commission Adjustment": "commission_adjustment",
    "VAT Amount": "vat_amount",
    "WHT Amount": "wht_amount"
  },

  // Template: Báo cáo Chi tiết Tài chính (Price Detail By Order ID)
  "TTS_PRICE_DETAIL_REPORT": {
    "Order ID": "order_id",
    "shop_name": "shop_name",
    "Currency": "currency",
    "Total Amount": "total_amount",
    "Payment Amount": "payment_amount",
    "Net Price Amount": "net_price_amount",
    "SKU List Price": "sku_list_price",
    "SKU Sale Price": "sku_sale_price",
    "Sub Total": "sub_total",
    "Seller Discount (Subtotal)": "seller_discount_subtotal",
    "Platform Discount (Subtotal)": "platform_discount_subtotal",
    "Voucher Deduction Seller": "voucher_deduction_seller",
    "Voucher Deduction Platform": "voucher_deduction_platform",
    "Tax Amount": "tax_amount",
    "Tax Rate": "tax_rate",
    "Subtotal Tax Amount": "subtotal_tax_amount",
    "Original Shipping Fee": "original_shipping_fee",
    "Shipping Fee": "shipping_fee",
    "Shipping Seller Discount": "shipping_seller_discount",
    "Shipping Platform Discount": "shipping_platform_discount",
    "Shipping Platform Voucher Discount": "shipping_platform_voucher_discount",
    "COD Fee": "cod_fee",
    "COD Fee Net Amount": "cod_fee_net_amount",
    "Gift Original Price": "gift_original_price",
    "Gift Net Price": "gift_net_price"
  },

  // Template: Báo cáo Giao dịch (Tổng hợp theo Đơn - Chạy nhanh)
  "TTS_TRANSACTION_AGGREGATE_REPORT": {
    "Order ID": "order_id",
    "shop_name": "shop_name",
    "Revenue (Settled)": "revenue_settled",
    "Settlement Amount": "settlement_amount",
    "Platform Commission": "platform_commission",
    "Transaction Fee": "transaction_fee",
    "Affiliate Commission": "affiliate_commission",
    "SFP Service Fee": "sfp_service_fee",
    "Shipping Fee (Deduction)": "shipping_fee_deduction",
    "Other Fees": "other_fees",
    "Transaction Types Found": "transaction_types_found"
  },

  // Template: Báo cáo Hiệu suất Shop (Shop Performance)
  "TTS_SHOP_PERFORMANCE_V202405": {
    "Start Date": "start_date",
    "End Date": "end_date",
    "shop_name": "shop_name",
    "GMV Amount": "gmv_amount",
    "GMV Currency": "gmv_currency",
    "Refund Amount": "refund_amount",
    "Avg Order Value": "avg_order_value",
    "Orders": "orders",
    "SKU Orders": "sku_orders",
    "Units Sold": "units_sold",
    "Buyers": "buyers",
    "Cancellations & Returns": "cancellations_returns",
    "Product Impressions": "product_impressions",
    "Product Page Views": "product_page_views",
    "Avg Product Page Visitors": "avg_product_page_visitors"
  },

  // Template: Báo cáo Chi tiết Sản phẩm (Product Performance Detail)
  "TTS_PRODUCT_DETAIL_PERFORMANCE_V202405": {
    "Product Name": "product_name",
    "Product ID": "product_id",
    "SKU ID": "sku_id",
    "shop_name": "shop_name",
    "Start Date": "start_date",
    "End Date": "end_date",
    "GMV Amount": "gmv_amount",
    "GMV Currency": "gmv_currency",
    "Orders": "orders",
    "Units Sold": "units_sold",
    "Impressions": "impressions",
    "Page Views": "page_views",
    "Click Through Rate": "click_through_rate",
    "Avg Page Visitors": "avg_page_visitors",
    "GMV (Live)": "gmv_live",
    "Units Sold (Live)": "units_sold_live",
    "Impressions (Live)": "impressions_live",
    "Page Views (Live)": "page_views_live",
    "CTR (Live)": "ctr_live",
    "GMV (Video)": "gmv_video",
    "Units Sold (Video)": "units_sold_video",
    "Impressions (Video)": "impressions_video",
    "Page Views (Video)": "page_views_video",
    "CTR (Video)": "ctr_video",
    "GMV (Shopping Center)": "gmv_shopping_center",
    "Units Sold (Shopping Center)": "units_sold_shopping_center",
    "Impressions (Shopping Center)": "impressions_shopping_center",
    "Page Views (Shopping Center)": "page_views_shopping_center",
    "CTR (Shopping Center)": "ctr_shopping_center"
  },

  // Template: Báo cáo Đơn hàng Affiliate (Affiliate Order Detail)
  "TTS_AFFILIATE_ORDER_SEARCH": {
    "Order ID": "order_id",
    "Order Status": "order_status",
    "Order Type": "order_type",
    "Create Time": "create_time",
    "Delivery Time": "delivery_time",
    "shop_name": "shop_name",
    "SKU ID": "sku_id",
    "Product ID": "product_id",
    "Quantity": "quantity",
    "Price Amount": "price_amount",
    "Currency": "currency",
    "Content Type": "content_type",
    "Content ID": "content_id",
    "Commission Model": "commission_model",
    "Tier Setting": "tier_setting",
    "Commission Rate": "commission_rate",
    "Shop Ads Rate": "shop_ads_rate",
    "Est. Commission Base": "est_commission_base",
    "Est. Paid Shop Ads Com.": "est_paid_shop_ads_com",
    "Est. Paid Commission": "est_paid_commission",
    "Est. Creator Bonus": "est_creator_bonus",
    "Actual Commission Base": "actual_commission_base",
    "Actual Paid Shop Ads Com.": "actual_paid_shop_ads_com",
    "Actual Paid Commission": "actual_paid_commission",
    "Actual Creator Bonus": "actual_creator_bonus",
    "Creator Username": "creator_username",
    "Campaign ID": "campaign_id",
    "Open Collab ID": "open_collab_id",
    "Target Collab ID": "target_collab_id",
    "Refunded Quantity": "refunded_quantity",
    "Returned Quantity": "returned_quantity"
  }
};

export const TIKTOK_SHOP_TEMPLATES_STRUCTURE = [
  {
    groupName: "(TTS) Tiktok Shop (Order)",
    templates: [
      {
        name: "Báo cáo Đơn hàng (Đầy đủ - Có cờ lọc)",
        config: {
          type: "TTS_ORDER_FULL_REPORT",
          selectable_fields: {
            "0. Định danh & Cờ lọc": ["Row Index", "Order ID", "Order Status", "Order Type", "shop_name"],
            "1. Thời gian (Thực tế)": ["Created Time", "Paid Time", "RTS Time", "Shipped Time", "Delivered Time", "Completed Time", "Cancelled Time", "Updated Time"],
            "2. Thời gian (Hạn chót/SLA)": ["RTS SLA Time", "TTS SLA Time", "Delivery SLA Time", "Cancel SLA Time", "Auto Cancel Time"],
            "3. Tài chính (Tổng quan)": ["Currency", "Total Amount", "Sub Total", "Order Original Price", "Payment Method", "Is COD?"],
            "4. Tài chính (Phí & Thuế)": ["Shipping Fee", "Original Shipping Fee", "Tax Amount", "Product Tax", "Shipping Tax", "Small Order Fee", "Retail Delivery Fee", "Insurance Fee"],
            "5. Tài chính (Chiết khấu)": ["Seller Discount", "Platform Discount", "Shipping Seller Discount", "Shipping Platform Discount"],
            "6. Vận chuyển & Hậu cần": ["Fulfillment Type", "Delivery Type", "Delivery Option", "Shipping Provider", "Tracking Number", "Warehouse ID"],
            "7. Khách hàng & Người nhận": ["Buyer UID", "Buyer Name", "Buyer Message", "Recipient Name", "Recipient Phone", "Full Address", "Postal Code", "Region/State", "City/Town", "District"],
            "8. Chi tiết Sản phẩm (Item)": ["Product Name", "SKU Name", "Seller SKU", "Quantity", "Item Status", "Item Sale Price", "Item Original Price", "Item Platform Disc.", "Item Seller Disc.", "Product ID", "SKU ID", "Package ID", "Package Status", "Item Cancel Reason", "SKU Image (H.ảnh)"]
          }
        }
      },
      {
        name: "Báo cáo Đơn hàng (Tổng hợp 1 dòng/đơn)",
        config: {
          type: "TTS_ORDER_REPORT",
          selectable_fields: {
            "1. Thông tin Đơn hàng": ["Order ID", "Status", "Order Type", "Buyer UID", "Item Summary (Tóm tắt SP)"],
            "2. Thời gian": ["Created Time", "Paid Time", "Shipped Time", "Delivered Time", "Completed Time"],
            "3. Tài chính": ["Total Amount", "Product Original Price", "Shipping Fee", "Seller Discount", "Platform Discount", "Payment Method"]
          }
        }
      },
      {
        name: "Báo cáo Đơn hàng (Chi tiết 1 dòng/SP)",
        config: {
          type: "TTS_ORDER_ITEM_REPORT",
          selectable_fields: {
            "1. Thông tin Sản phẩm": ["Product Name", "SKU Name", "Seller SKU", "Quantity", "Item Sale Price", "Item Status"],
            "2. Thông tin Đơn hàng": ["Row Index", "Order ID", "Status", "Created Time", "Total Amount"]
          }
        }
      }, 
    ]
  },
  {
    groupName: "(TTS) Tiktok Shop (Finance)",
    templates: [
      {
          name: "Báo cáo Quyết toán (Settlements)",
          config: {
            type: "TTS_FINANCE_SETTLEMENT",
            selectable_fields: {
              "1. Định danh & Trạng thái": ["Settlement ID", "Payment ID", "Status", "shop_name"],
              "2. Thời gian": ["Statement Time", "Paid Time"],
              "3. Số tiền (Chính)": ["Settlement Amount", "Currency", "Revenue Amount"],
              "4. Phí & Điều chỉnh": ["Fee Amount", "Adjustment Amount", "Shipping Cost Amount", "Net Sales Amount"],
              "5. Ngân hàng (Nếu có)": ["Bank Account (Masked)", "Bank Name"]
            }
          }
      },
      {
        name: "Báo cáo Giao dịch theo Kỳ Quyết toán (Transaction by Statement)",
        config: {
          type: "TTS_TRANSACTION_BY_STATEMENT",
          selectable_fields: {
            "1. Định danh": ["Statement ID", "Order ID", "SKU ID", "Transaction ID", "shop_name"],
            "2. Thông tin Giao dịch": ["Transaction Type", "Transaction Time", "Order Create Time"],
            "3. Tổng hợp Tài chính": ["Currency", "Settlement Amount", "Revenue Amount", "Shipping Cost Amount", "Fee & Tax Amount", "Adjustment Amount"],
            "4. Doanh thu chi tiết (Revenue Breakdown)": ["Subtotal Before Disc.", "Refund Subtotal Before Disc.", "Seller Discount", "Seller Discount Refund", "COD Service Fee", "Refund COD Service Fee"],
            "5. Phí Vận chuyển (Shipping Cost Breakdown)": ["Actual Shipping Fee", "Shipping Fee Discount", "Customer Paid Shipping", "Return Shipping Fee", "Replacement Shipping Fee", "Exchange Shipping Fee", "Signature Confirmation Fee", "Shipping Insurance Fee", "Return Shipping Label Fee", "Seller Self Shipping Fee", "Return Shipping Paid by Buyer", "Failed Delivery Subsidy", "Free Shipping Fee", "Free Return Subsidy"],
            "6. Các loại Phí (Fee Breakdown)": ["Platform Commission", "Referral Fee", "Refund Admin Fee", "Transaction Fee", "Credit Card Handling Fee", "Affiliate Commission", "Affiliate Com. Before PIT", "Affiliate Partner Com.", "Affiliate Ads Com.", "SFP Service Fee", "Live Specials Fee", "Bonus Cashback Fee", "Mall Service Fee", "Voucher Xtra Fee", "Flash Sales Fee", "Cofunded Promotion Fee", "Pre-order Fee", "TSP Commission", "DT Handling Fee", "EPR POB Fee", "Fee Per Item Sold", "Seller Paylater Fee", "Cofunded Creator Bonus", "Dynamic Commission", "External Affiliate Fee", "VN Fix Infrastructure Fee", "Affiliate Com. Deposit", "Affiliate Com. Release", "Tap Shop Ads Com.", "Shipping Guarantee Fee", "Installation Service Fee", "Campaign Resource Fee"],
            "7. Thuế (Tax Breakdown)": ["VAT Amount", "Import VAT", "Customs Duty", "Customs Clearance", "SST Amount", "GST Amount", "IVA Amount", "ISR Amount", "Anti-dumping Duty", "Local VAT", "PIT Amount"]
          },
          unchecked_by_default: ["Return Shipping Fee", "Replacement Shipping Fee", "Exchange Shipping Fee", "Signature Confirmation Fee", "Shipping Insurance Fee", "Return Shipping Label Fee", "Seller Self Shipping Fee", "Return Shipping Paid by Buyer", "Failed Delivery Subsidy", "Free Shipping Fee", "Free Return Subsidy", "Referral Fee", "Refund Admin Fee", "Credit Card Handling Fee", "Affiliate Partner Com.", "Affiliate Ads Com.", "Live Specials Fee", "Bonus Cashback Fee", "Mall Service Fee", "Voucher Xtra Fee", "Flash Sales Fee", "Cofunded Promotion Fee", "Pre-order Fee", "TSP Commission", "DT Handling Fee", "EPR POB Fee", "Fee Per Item Sold", "Seller Paylater Fee", "Cofunded Creator Bonus", "Dynamic Commission", "External Affiliate Fee", "VN Fix Infrastructure Fee", "Affiliate Com. Deposit", "Affiliate Com. Release", "Tap Shop Ads Com.", "Shipping Guarantee Fee", "Installation Service Fee", "VAT Amount", "Import VAT", "Customs Duty", "Customs Clearance", "SST Amount", "GST Amount", "IVA Amount", "ISR Amount", "Anti-dumping Duty", "PIT Amount"]
        }
      },
      {
        name: "Báo cáo Giao dịch theo Đơn hàng (Transaction by Order)",
        config: {
          type: "TTS_TRANSACTION_BY_ORDER_V202501",
          selectable_fields: {
            "1. Định danh (IDs)": ["Order ID", "SKU ID", "Statement ID", "shop_name"],
            "2. Thông tin cơ bản": ["Product Name", "SKU Name", "Quantity", "Order Create Time", "Order Update Time"],
            "3. Tổng hợp Tài chính": ["Currency", "Settlement Amount", "Revenue Amount", "Shipping Cost Amount", "Fee & Tax Amount"],
            "4. Doanh thu chi tiết (Revenue Breakdown)": ["Subtotal Before Disc.", "Seller Discount", "Refund Subtotal Before Disc.", "Refund Seller Discount"],
            "5. Phí Vận chuyển chi tiết (Shipping Breakdown)": ["Actual Shipping Fee", "Shipping Fee Discount", "Customer Paid Shipping", "Return Shipping Fee", "Platform Shipping Disc.", "Seller Shipping Disc."],
            "6. Các loại Phí (Fees)": ["Platform Commission", "Affiliate Commission", "Transaction Fee", "SFP Service Fee", "Free Shipping Fee", "Commission Adjustment"],
            "7. Thuế (Taxes)": ["VAT Amount", "WHT Amount"]
          }
        }
      },
      {
        name: "Báo cáo Chi tiết Tài chính (Price Detail By Order ID)",
        config: {
          type: "TTS_PRICE_DETAIL_REPORT",
          selectable_fields: {
            "1. Định danh Đơn": ["Order ID", "shop_name"],
            "2. Tổng quan": ["Currency", "Total Amount", "Payment Amount", "Net Price Amount"],
            "3. Giá sản phẩm": ["SKU List Price", "SKU Sale Price", "Sub Total"],
            "4. Khấu trừ/Giảm giá": ["Seller Discount (Subtotal)", "Platform Discount (Subtotal)", "Voucher Deduction Seller", "Voucher Deduction Platform"],
            "5. Thuế": ["Tax Amount", "Tax Rate", "Subtotal Tax Amount"],
            "6. Vận chuyển": ["Original Shipping Fee", "Shipping Fee", "Shipping Seller Discount", "Shipping Platform Discount", "Shipping Platform Voucher Discount"],
            "7. Phí khác": ["COD Fee", "COD Fee Net Amount", "Gift Original Price", "Gift Net Price"]
          }
        }
      },
      {
        name: "Báo cáo Giao dịch (Tổng hợp theo Đơn - Chạy nhanh)",
        config: {
          type: "TTS_TRANSACTION_AGGREGATE_REPORT",
          selectable_fields: {
            "1. Định danh": ["Order ID", "shop_name"],
            "2. Doanh thu & Quyết toán": ["Revenue (Settled)", "Settlement Amount"],
            "3. Các loại Phí Sàn (Dự kiến)": ["Platform Commission", "Transaction Fee", "Affiliate Commission", "SFP Service Fee", "Shipping Fee (Deduction)", "Other Fees"],
            "4. Debug Info": ["Transaction Types Found"]
          }
        }
      }
    ]
  },
  {
    groupName: "(TTS) Báo cáo Hiệu suất (Performance)",
    templates: [
      {
        name: "Báo cáo Hiệu suất Shop (Shop Performance)",
        config: {
          type: "TTS_SHOP_PERFORMANCE_V202405",
          selectable_fields: {
            "1. Thời gian": ["Start Date", "End Date", "shop_name"],
            "2. Doanh thu (Tiền)": ["GMV Amount", "GMV Currency", "Refund Amount", "Avg Order Value"],
            "3. Đơn hàng & Sản phẩm": ["Orders", "SKU Orders", "Units Sold", "Buyers", "Cancellations & Returns"],
            "4. Lưu lượng (Traffic)": ["Product Impressions", "Product Page Views", "Avg Product Page Visitors"]
          }
        }
      },
      {
        name: "Báo cáo Chi tiết Sản phẩm (Product Performance Detail)",
        config: {
          type: "TTS_PRODUCT_DETAIL_PERFORMANCE_V202405",
          selectable_fields: {
            "1. Định danh": ["Product Name", "Product ID", "SKU ID", "shop_name"],
            "2. Thời gian": ["Start Date", "End Date"],
            "3. Chỉ số Tổng (Total)": [
                "GMV Amount", "GMV Currency", 
                "Orders", "Units Sold", 
                "Impressions", "Page Views", 
                "Click Through Rate", "Avg Page Visitors"
            ],
            "4. Chỉ số LIVE": [
                "GMV (Live)", "Units Sold (Live)", 
                "Impressions (Live)", "Page Views (Live)", 
                "CTR (Live)"
            ],
            "5. Chỉ số VIDEO": [
                "GMV (Video)", "Units Sold (Video)", 
                "Impressions (Video)", "Page Views (Video)", 
                "CTR (Video)"
            ],
            "6. Chỉ số SHOPPING CENTER": [
                "GMV (Shopping Center)", "Units Sold (Shopping Center)", 
                "Impressions (Shopping Center)", "Page Views (Shopping Center)", 
                "CTR (Shopping Center)"
            ]
          },
          unchecked_by_default: [
              "GMV (Live)", "Units Sold (Live)", "Impressions (Live)", "Page Views (Live)", "CTR (Live)",
              "GMV (Video)", "Units Sold (Video)", "Impressions (Video)", "Page Views (Video)", "CTR (Video)",
              "GMV (Shopping Center)", "Units Sold (Shopping Center)", "Impressions (Shopping Center)", "Page Views (Shopping Center)", "CTR (Shopping Center)"
          ]
        }
      }
    ]
  }, 
  {
    groupName: "(TTS) Affiliate (Tiếp thị liên kết)",
    templates: [
      {
        name: "Báo cáo Đơn hàng Affiliate (Affiliate Order Detail)",
        config: {
          type: "TTS_AFFILIATE_ORDER_SEARCH", // Type mới
          selectable_fields: {
            "1. Thông tin Đơn hàng": ["Order ID", "Order Status", "Order Type", "Create Time", "Delivery Time", "shop_name"],
            "2. Thông tin SKU & Sản phẩm": ["SKU ID", "Product ID", "Quantity", "Price Amount", "Currency", "Content Type", "Content ID"],
            "3. Hoa hồng (Tỷ lệ)": ["Commission Model", "Tier Setting", "Commission Rate", "Shop Ads Rate"],
            "4. Hoa hồng (Ước tính)": [
                "Est. Commission Base", "Est. Paid Shop Ads Com.", 
                "Est. Paid Commission", "Est. Creator Bonus"
            ],
            "5. Hoa hồng (Thực tế)": [
                "Actual Commission Base", "Actual Paid Shop Ads Com.", 
                "Actual Paid Commission", "Actual Creator Bonus"
            ],
            "6. Thông tin Creator & Campaign": ["Creator Username", "Campaign ID", "Open Collab ID", "Target Collab ID"],
            "7. Trạng thái Hủy/Hoàn": ["Refunded Quantity", "Returned Quantity"]
          },
          // Tự động bỏ chọn các trường chi tiết ít dùng để báo cáo gọn hơn
          unchecked_by_default: [
              "Order Type", "Delivery Time", "Content ID", 
              "Tier Setting", "Shop Ads Rate", 
              "Est. Commission Base", "Est. Paid Shop Ads Com.",
              "Actual Commission Base", "Actual Paid Shop Ads Com.",
              "Est. Creator Bonus", "Actual Creator Bonus",
              "Open Collab ID", "Target Collab ID"
          ]
        }
      }
    ]
  },
];