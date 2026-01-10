// Storage key for TikTok Shop list cache
export const TIKTOK_SHOP_LIST_CACHE_KEY = 'tiktok_shop_authorized_shops_list';

export const TIKTOK_SHOP_TEMPLATES_STRUCTURE = [
  {
    groupName: "(TTS) Tiktok Shop (Order)",
    templates: [
      {
        name: "Báo cáo Đơn hàng (Đầy đủ - Có cờ lọc)",
        config: {
          type: "TTS_ORDER_FULL_REPORT",
          selectable_fields: {
            "0. Định danh & Cờ lọc": ["Is Primary Row", "Order ID", "Order Status", "Order Type", "shop_name"],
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
            "2. Thông tin Đơn hàng": ["Order ID", "Status", "Created Time", "Total Amount"]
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