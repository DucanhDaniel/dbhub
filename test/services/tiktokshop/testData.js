const TEST_SHOP = {
  id: "7494888844653660383",
  name: "Caraluna Jewelry",
};

export const TIKTOKSHOP_TEST_CASES = [
  {
    name: "Báo cáo Đơn hàng (Đầy đủ - Có cờ lọc)",
    taskType: "TIKTOKSHOP_ORDER",
    params: {
      templateName: "Báo cáo Đơn hàng (Đầy đủ - Có cờ lọc)",
      chunk: {
        accountsToProcess: [TEST_SHOP]
      },
      startDate: "2025-08-01",
      endDate: "2025-12-07",
      selectedFields: [
        "Row Index", "Order ID", "Order Status", "Order Type", "shop_name",
        "Created Time", "Paid Time", "RTS Time", "Shipped Time", "Delivered Time",
        "Completed Time", "Cancelled Time", "Updated Time", "RTS SLA Time", "TTS SLA Time", "Delivery SLA Time", "Cancel SLA Time", "Auto Cancel Time", "Currency", "Total Amount",
        "Sub Total", "Order Original Price", "Payment Method", "Is COD?", "Shipping Fee", "Original Shipping Fee", "Tax Amount", "Product Tax", "Shipping Tax", "Small Order Fee",
        "Retail Delivery Fee", "Insurance Fee", "Seller Discount", "Platform Discount", "Shipping Seller Discount", "Shipping Platform Discount", "Fulfillment Type", "Delivery Type", "Delivery Option", "Shipping Provider",
        "Tracking Number", "Warehouse ID", "Buyer UID", "Buyer Name", "Buyer Message", "Recipient Name", "Recipient Phone", "Full Address", "Postal Code", "Region/State",
        "City/Town", "District", "Product Name", "SKU Name", "Seller SKU", "Quantity", "Item Status", "Item Sale Price", "Item Original Price", "Item Platform Disc.",
        "Item Seller Disc.", "Product ID", "SKU ID", "Package ID", "Package Status", "Item Cancel Reason", "SKU Image (H.ảnh)"
      ]
    },
  },

  {
    name: "Báo cáo Đơn hàng (Tổng hợp 1 dòng/đơn)",
    taskType: "TIKTOKSHOP_ORDER",
    params: {
      templateName: "Báo cáo Đơn hàng (Tổng hợp 1 dòng/đơn)",
      chunk: {
        accountsToProcess: [TEST_SHOP]
      },
      startDate: "2025-08-01",
      endDate: "2025-12-07",
      selectedFields: [
        "Order ID", "Status", "Order Type", "Buyer UID", "Item Summary (Tóm tắt SP)", "Created Time", "Paid Time", "Shipped Time", "Delivered Time", "Completed Time",
        "Total Amount", "Product Original Price", "Shipping Fee", "Seller Discount", "Platform Discount", "Payment Method"
      ]
    },
  },

  {
    name: "Báo cáo Đơn hàng (Chi tiết 1 dòng/SP)",
    taskType: "TIKTOKSHOP_ORDER",
    params: {
      templateName: "Báo cáo Đơn hàng (Chi tiết 1 dòng/SP)",
      chunk: {
        accountsToProcess: [TEST_SHOP]
      },
      startDate: "2025-08-01",
      endDate: "2025-12-07",
      selectedFields: [
        "Row Index", "Product Name", "SKU Name", "Seller SKU", "Quantity", "Item Sale Price", "Item Status", "Order ID", "Status", "Created Time", "Total Amount"
      ]
    },
  },

  {
    name: "Báo cáo Quyết toán (Settlements)",
    taskType: "TIKTOKSHOP_SETTLEMENT",
    params: {
      templateName: "Báo cáo Quyết toán (Settlements)",
      chunk: {
        accountsToProcess: [TEST_SHOP]
      },
      startDate: "2025-10-01",
      endDate: "2025-12-31",
      selectedFields: [
        "Settlement ID", "Payment ID", "Status", "Settlement Amount", "Currency",
        "Revenue Amount", "Fee Amount", "Statement Time", "Paid Time", "Bank Name"
      ]
    },
  },

  {
    name: "Báo cáo Giao dịch theo Đơn hàng (Transaction by Order)",
    taskType: "TIKTOKSHOP_TRANSACTION_BY_ORDER",
    params: {
      templateName: "Báo cáo Giao dịch theo Đơn hàng (Transaction by Order)",
      chunk: {
        accountsToProcess: [TEST_SHOP]
      },
      startDate: "2025-08-01",
      endDate: "2025-12-31",
      selectedFields: [
        "Order ID", "SKU ID", "Statement ID", "shop_name", "Product Name", "SKU Name", "Quantity", "Order Create Time", "Order Update Time", "Currency",
        "Settlement Amount", "Revenue Amount", "Shipping Cost Amount", "Fee & Tax Amount", "Subtotal Before Disc.", "Seller Discount", "Refund Subtotal Before Disc.", "Refund Seller Discount", "Actual Shipping Fee", "Shipping Fee Discount",
        "Customer Paid Shipping", "Return Shipping Fee", "Platform Shipping Disc.", "Seller Shipping Disc.", "Platform Commission", "Affiliate Commission", "Transaction Fee", "SFP Service Fee", "Free Shipping Fee", "Commission Adjustment",
        "VAT Amount", "WHT Amount"
      ]
    },
  },

  {
    name: "Báo cáo Chi tiết Tài chính (Price Detail By Order ID)",
    taskType: "TIKTOKSHOP_PRICE_DETAIL",
    params: {
      templateName: "Báo cáo Chi tiết Tài chính (Price Detail By Order ID)",
      chunk: {
        accountsToProcess: [TEST_SHOP]
      },
      startDate: "2025-08-01",
      endDate: "2025-12-31",
      selectedFields: [
        "Order ID", "shop_name", "Currency", "Total Amount", "Payment Amount", "Net Price Amount", "SKU List Price", "SKU Sale Price", "Sub Total", "Seller Discount (Subtotal)",
        "Platform Discount (Subtotal)", "Voucher Deduction Seller", "Voucher Deduction Platform", "Tax Amount", "Tax Rate", "Subtotal Tax Amount", "Original Shipping Fee", "Shipping Fee", "Shipping Seller Discount", "Shipping Platform Discount",
        "Shipping Platform Voucher Discount", "COD Fee", "COD Fee Net Amount", "Gift Original Price", "Gift Net Price"
      ]
    },
  },

  {
    name: "Báo cáo Giao dịch theo Kỳ Quyết toán (Transaction by Statement)",
    taskType: "TIKTOKSHOP_TRANSACTION_BY_STATEMENT",
    params: {
      templateName: "Báo cáo Giao dịch theo Kỳ Quyết toán (Transaction by Statement)",
      chunk: {
        accountsToProcess: [TEST_SHOP]
      },
      startDate: "2025-08-01",
      endDate: "2025-12-31",
      selectedFields: [
        "Statement ID", "Order ID", "SKU ID", "Transaction ID", "shop_name", "Transaction Type", "Transaction Time", "Order Create Time", "Currency", "Settlement Amount",
        "Revenue Amount", "Shipping Cost Amount", "Fee & Tax Amount", "Adjustment Amount", "Subtotal Before Disc.", "Refund Subtotal Before Disc.", "Seller Discount", "Seller Discount Refund", "COD Service Fee", "Refund COD Service Fee",
        "Actual Shipping Fee", "Shipping Fee Discount", "Customer Paid Shipping", "Return Shipping Fee", "Platform Commission", "Transaction Fee", "Affiliate Commission", "SFP Service Fee", "Free Shipping Fee", "VAT Amount"
      ]
    },
  },

  // { // Template này đang lỗi!
  //   name: "Báo cáo Hiệu suất Shop (Shop Performance)",
  //   taskType: "TIKTOKSHOP_SHOP_PERFORMANCE",
  //   params: {
  //     templateName: "Báo cáo Hiệu suất Shop (Shop Performance)",
  //     chunk: {
  //       accountsToProcess: [TEST_SHOP]
  //     },
  //     startDate: "2025-12-01",
  //     endDate: "2025-12-31",
  //     selectedFields: [
  //       "Start Date", "End Date", "shop_name", "GMV Amount", "GMV Currency", "Refund Amount", "Avg Order Value", "Orders", "SKU Orders", "Units Sold",
  //       "Buyers", "Cancellations & Returns", "Product Impressions", "Product Page Views", "Avg Product Page Visitors"
  //     ]
  //   },
  // },

  {
    name: "Báo cáo Chi tiết Sản phẩm (Product Performance Detail)",
    taskType: "TIKTOKSHOP_PRODUCT_PERFORMANCE",
    params: {
      templateName: "Báo cáo Chi tiết Sản phẩm (Product Performance Detail)",
      chunk: {
        accountsToProcess: [TEST_SHOP]
      },
      startDate: "2025-11-01",
      endDate: "2025-12-31",
      selectedFields: [
        "Product Name", "Product ID", "SKU ID", "shop_name", "Start Date", "End Date", "GMV Amount", "GMV Currency", "Orders", "Units Sold",
        "Impressions", "Page Views", "Click Through Rate", "Avg Page Visitors", "GMV (Live)", "Units Sold (Live)", "Impressions (Live)", "Page Views (Live)", "CTR (Live)", "GMV (Video)",
        "Units Sold (Video)", "Impressions (Video)", "Page Views (Video)", "CTR (Video)", "GMV (Shopping Center)", "Units Sold (Shopping Center)", "Impressions (Shopping Center)", "Page Views (Shopping Center)", "CTR (Shopping Center)"
      ]
    },
  },
];

export const TEST_USER = {
  username: "tts_tester",
  email: "tts_tester@opendb.com",
  password: "password123",
  settings: {
    "TIKTOKSHOP_ACCESS_TOKEN": process.env.TIKTOK_SHOP_EXAMPLE_ACCESS_TOKEN || "mock-token",
    "TIKTOKSHOP_REFRESH_TOKEN": process.env.TIKTOK_SHOP_EXAMPLE_REFRESH_TOKEN || "mock-refresh-token",
    "SAVED_LICENSE_KEY": "VALID-LICENSE"
  }
};