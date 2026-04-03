import dotenv from 'dotenv';
dotenv.config();
dotenv.config({ path: '.env.tokens' });

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Dynamically import TikTokShop modules after env vars are loaded
const { refreshTiktokShopToken, getAuthorizedShops, getAllTiktokProductIds } = await import("../../../src/services/tiktokshop/api.js");
const { processTiktokShopJob } = await import("../../../src/services/tiktokshop/index.js");

// Get current directory for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Sample data output directory
const SAMPLE_DATA_DIR = path.join(__dirname, '../../../sample_data/tiktokshop');
const ACCESS_TOKEN = process.env.TIKTOK_SHOP_EXAMPLE_ACCESS_TOKEN;

// Ensure sample_data directory exists
if (!fs.existsSync(SAMPLE_DATA_DIR)) {
  fs.mkdirSync(SAMPLE_DATA_DIR, { recursive: true });
  console.log(`📁 Created directory: ${SAMPLE_DATA_DIR}`);
}

// Mock logger
const mockLogger = {
  info: (msg) => console.log(`[INFO] ${msg}`),
  warn: (msg) => console.warn(`[WARN] ${msg}`),
  error: (msg) => console.error(`[ERROR] ${msg}`)
};


async function writeSampleData(filename, data, mode = 'FILE', templateName = null, userId = null) {
  if (mode === 'FILE') {
    // Mode 1: Ghi ra file JSON
    const filepath = path.join(SAMPLE_DATA_DIR, filename);
    fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`💾 Saved sample data to FILE: ${filepath}`);
  }
  else if (mode === 'DB') {
    // Mode 2: Ghi vào database
    if (!templateName || !userId) {
      console.error('❌ Mode DB requires templateName and userId');
      return;
    }

    const { writeDataToDatabase } = await import('../../../src/db/dataWriter.js');

    console.log(`💾 Writing sample data to DATABASE...`);
    console.log(`   Template: ${templateName}`);
    console.log(`   User ID: ${userId}`);
    console.log(`   Rows: ${data.length}`);

    const result = await writeDataToDatabase(templateName, data, userId);

    if (result.success) {
      console.log(`✅ Successfully wrote ${result.count} rows to database`);
    } else {
      console.error(`❌ Failed to write to database: ${result.error}`);
    }
  }
  else {
    console.error(`❌ Invalid mode: ${mode}. Use 'FILE' or 'DB'`);
  }
}


// Test 1: Refresh Token
async function testRefreshToken() {
  console.log('\n========== TEST 1: Refresh Token ==========');
  try {
    const result = await refreshTiktokShopToken(process.env.TIKTOK_SHOP_EXAMPLE_REFRESH_TOKEN);
    console.log('✅ Token refresh successful:', result);
  } catch (error) {
    console.error('❌ Token refresh failed:', error.message);
  }
}

async function test_getShopCipher() {
  console.log('\n========== TEST: Get Authorized Shops ==========');

  try {
    const result = await getAuthorizedShops(
      ACCESS_TOKEN,
      mockLogger
    );

    console.log('✅ Authorized shops fetched:', result);

    writeSampleData('authorized_shops.json', {
      timestamp: new Date().toISOString(),
      count: result.length,
      shops: result
    });
  } catch (error) {
    console.error('❌ Get shops failed:', error.message);
  }
}

// Test 2: Order Processor 
async function testOrderProcessorFullData() {
  console.log('\n========== TEST 2: Order Processor (Structure Test) ==========');

  const testParams = {
    templateName: "Báo cáo Đơn hàng (Đầy đủ - Có cờ lọc)",
    chunk: {
      accountsToProcess: [{
        id: "7494888844653660383",
        name: "Caraluna Jewelry",
      }]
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
  };

  try {
    console.log('📋 Test Parameters:', JSON.stringify(testParams, null, 2));
    console.log('\n⚠️  Note: This will make real API calls if you have valid credentials.');
    console.log('⚠️  To skip real API test, press Ctrl+C now.\n');

    // Uncomment below to test with real API
    const result = await processTiktokShopJob(
      testParams,
      ACCESS_TOKEN,
      'test_user_id',
      mockLogger,
      true
    );

    console.log('✅ Processor Result:', {
      status: result.status,
      rowCount: result.newRows,
      message: result.message,
      sampleData: result.data.slice(0, 2)
    });

    // Save to sample_data
    // await writeSampleData(
    //   'Báo_cáo_Đơn_hàng_(Đầy đủ_-_Có_cờ_lọc).json',  // filename (optional khi mode DB, để log)
    //   result.data,                    // data array
    //   'DB',                         // mode
    //   'Báo cáo Đơn hàng (Đầy đủ - Có cờ lọc)',           // template name
    //   'user123'                     // user ID
    // );

    console.log('✅ Processor structure validated');

  } catch (error) {
    console.error('❌ Processor test failed:', error.message);
    console.error('Stack:', error.stack);
  }
}

async function testOrderProcessor1Row1Order() {
  console.log('\n========== TEST 2: Order Processor (Structure Test) ==========');

  const testParams = {
    templateName: "Báo cáo Đơn hàng (Tổng hợp 1 dòng/đơn)",
    chunk: {
      accountsToProcess: [{
        id: "7494888844653660383",
        name: "Caraluna Jewelry",
      }]
    },
    startDate: "2025-08-01",
    endDate: "2025-12-07",
    selectedFields: [
      "Order ID", "Status", "Order Type", "Buyer UID", "Item Summary (Tóm tắt SP)", "Created Time", "Paid Time", "Shipped Time", "Delivered Time", "Completed Time",
      "Total Amount", "Product Original Price", "Shipping Fee", "Seller Discount", "Platform Discount", "Payment Method"
    ]
  };

  try {
    console.log('📋 Test Parameters:', JSON.stringify(testParams, null, 2));
    console.log('\n⚠️  Note: This will make real API calls if you have valid credentials.');
    console.log('⚠️  To skip real API test, press Ctrl+C now.\n');

    // Uncomment below to test with real API
    const result = await processTiktokShopJob(
      testParams,
      ACCESS_TOKEN,
      'test_user_id',
      mockLogger,
      true
    );

    console.log('✅ Processor Result:', {
      status: result.status,
      rowCount: result.newRows,
      message: result.message,
      sampleData: result.data.slice(0, 2)
    });

    // Save to sample_data
    // await writeSampleData(
    //   'Báo cáo Đơn hàng (Tổng hợp 1 dòngđơn).json',  // filename (optional khi mode DB, để log)
    //   result.data,                    // data array
    //   'DB',                         // mode
    //   'Báo cáo Đơn hàng (Tổng hợp 1 dòng/đơn)',           // template name
    //   'user123'                     // user ID
    // );

    console.log('✅ Processor structure validated');

  } catch (error) {
    console.error('❌ Processor test failed:', error.message);
    console.error('Stack:', error.stack);
  }
}

async function testOrderProcessor1Row1Prod() {
  console.log('\n========== TEST 2: Order Processor (Structure Test) ==========');

  const testParams = {
    templateName: "Báo cáo Đơn hàng (Chi tiết 1 dòng/SP)",
    chunk: {
      accountsToProcess: [{
        id: "7494888844653660383",
        name: "Caraluna Jewelry",
      }]
    },
    startDate: "2025-08-01",
    endDate: "2025-12-07",
    selectedFields: [
      "Row Index", "Product Name", "SKU Name", "Seller SKU", "Quantity", "Item Sale Price", "Item Status", "Order ID", "Status", "Created Time", "Total Amount"]
  };

  try {
    console.log('📋 Test Parameters:', JSON.stringify(testParams, null, 2));
    console.log('\n⚠️  Note: This will make real API calls if you have valid credentials.');
    console.log('⚠️  To skip real API test, press Ctrl+C now.\n');

    // Uncomment below to test with real API
    const result = await processTiktokShopJob(
      testParams,
      ACCESS_TOKEN,
      'test_user_id',
      mockLogger,
      true
    );

    console.log('✅ Processor Result:', {
      status: result.status,
      rowCount: result.newRows,
      message: result.message,
      sampleData: result.data.slice(0, 2)
    });

    // Save to sample_data
    // await writeSampleData(
    //   'Báo cáo Đơn hàng (Chi tiết 1 dòngSP).json',  // filename (optional khi mode DB, để log)
    //   result.data,                    // data array
    //   'DB',                         // mode
    //   'Báo cáo Đơn hàng (Chi tiết 1 dòng/SP)',           // template name
    //   'user123'                     // user ID
    // );

    console.log('✅ Processor structure validated');

  } catch (error) {
    console.error('❌ Processor test failed:', error.message);
    console.error('Stack:', error.stack);
  }
}

// Test 2.5: Settlement Processor
async function testSettlementProcessor() {
  console.log('\n========== TEST 2.5: Settlement Processor ==========');

  const testParams = {
    templateName: "Báo cáo Quyết toán (Settlements)",
    chunk: {
      accountsToProcess: [{
        id: "7494888844653660383",
        name: "Caraluna Jewelry",
      }]
    },
    startDate: "2025-10-01",
    endDate: "2025-12-31",
    selectedFields: [
      "Settlement ID",
      "Payment ID",
      "Status",
      "Settlement Amount",
      "Currency",
      "Revenue Amount",
      "Fee Amount",
      "Statement Time",
      "Paid Time",
      "Bank Name"
    ]
  };

  try {
    console.log('📋 Test Parameters:', JSON.stringify(testParams, null, 2));
    console.log('\n⚠️  Note: This will make real API calls if you have valid credentials.');
    console.log('⚠️  To skip real API test, press Ctrl+C now.\n');


    const result = await processTiktokShopJob(
      testParams,
      ACCESS_TOKEN,
      'test_user_id',
      mockLogger,
      true
    );

    console.log('✅ Settlement Processor Result:', {
      status: result.status,
      rowCount: result.newRows,
      message: result.message,
      sampleData: result.data.slice(0, 2)
    });

    // Display all fields from first row
    if (result.data.length > 0) {
      console.log('\n📊 Sample Settlement Data (First Row):');
      console.log(JSON.stringify(result.data[0], null, 2));
    }

    // Save to sample_data
    // writeSampleData('Báo cáo Quyết toán (Settlements).json', result.data, "DB",
    //   "Báo cáo Quyết toán (Settlements)", "test-user"
    // );

  } catch (error) {
    console.error('❌ Settlement processor test failed:', error.message);
    console.error('Stack:', error.stack);
  }
}

// Test 2.6: Transaction by Order Processor
async function testTransactionByOrderProcessor() {
  console.log('\n========== TEST 2.6: Transaction by Order Processor ==========');

  const testParams = {
    templateName: "Báo cáo Giao dịch theo Đơn hàng (Transaction by Order)",
    chunk: {
      accountsToProcess: [{
        id: "7494888844653660383",
        name: "Caraluna Jewelry",
      }]
    },
    startDate: "2025-08-01",
    endDate: "2025-12-31",
    selectedFields: [
      "Order ID", "SKU ID", "Statement ID", "shop_name", "Product Name", "SKU Name", "Quantity", "Order Create Time", "Order Update Time", "Currency",
      "Settlement Amount", "Revenue Amount", "Shipping Cost Amount", "Fee & Tax Amount", "Subtotal Before Disc.", "Seller Discount", "Refund Subtotal Before Disc.", "Refund Seller Discount", "Actual Shipping Fee", "Shipping Fee Discount",
      "Customer Paid Shipping", "Return Shipping Fee", "Platform Shipping Disc.", "Seller Shipping Disc.", "Platform Commission", "Affiliate Commission", "Transaction Fee", "SFP Service Fee", "Free Shipping Fee", "Commission Adjustment",
      "VAT Amount", "WHT Amount"
    ]
  };

  try {
    console.log('📋 Test Parameters:', JSON.stringify(testParams, null, 2));
    console.log('\n⚠️  Note: This will make real API calls and may take several minutes.');
    console.log('⚠️  To skip real API test, press Ctrl+C now.\n');


    const result = await processTiktokShopJob(
      testParams,
      ACCESS_TOKEN,
      'test_user_id',
      mockLogger,
      true
    );

    console.log('✅ Transaction by Order Processor Result:', {
      status: result.status,
      rowCount: result.newRows,
      message: result.message,
      sampleData: result.data.slice(0, 2)
    });

    // Display all fields from first row
    if (result.data.length > 0) {
      console.log('\n📊 Sample Transaction Data (First Row):');
      console.log(JSON.stringify(result.data[0], null, 2));
    }

    // Save to sample_data
    // writeSampleData('Báo cáo Giao dịch theo Đơn hàng (Transaction by Order).json', result.data, 
    //   "DB", "Báo cáo Giao dịch theo Đơn hàng (Transaction by Order)", "user-id"
    // );

  } catch (error) {
    console.error('❌ Transaction by Order processor test failed:', error.message);
    console.error('Stack:', error.stack);
  }
}

// Test 2.7: Price Detail Processor
async function testPriceDetailProcessor() {
  console.log('\n========== TEST 2.7: Price Detail Processor ==========');

  const testParams = {
    templateName: "Báo cáo Chi tiết Tài chính (Price Detail By Order ID)",
    chunk: {
      accountsToProcess: [{
        id: "7494888844653660383",
        name: "Caraluna Jewelry",
      }]
    },
    startDate: "2025-08-01",
    endDate: "2025-12-31",
    selectedFields: [
      "Order ID", "shop_name", "Currency", "Total Amount", "Payment Amount", "Net Price Amount", "SKU List Price", "SKU Sale Price", "Sub Total", "Seller Discount (Subtotal)",
      "Platform Discount (Subtotal)", "Voucher Deduction Seller", "Voucher Deduction Platform", "Tax Amount", "Tax Rate", "Subtotal Tax Amount", "Original Shipping Fee", "Shipping Fee", "Shipping Seller Discount", "Shipping Platform Discount",
      "Shipping Platform Voucher Discount", "COD Fee", "COD Fee Net Amount", "Gift Original Price", "Gift Net Price"
    ]
  };

  try {
    console.log('📋 Test Parameters:', JSON.stringify(testParams, null, 2));
    console.log('\n⚠️  Note: This will make real API calls.');
    console.log('⚠️  To skip real API test, press Ctrl+C now.\n');


    const result = await processTiktokShopJob(
      testParams,
      ACCESS_TOKEN,
      'test_user_id',
      mockLogger,
      true
    );

    console.log('✅ Price Detail Processor Result:', {
      status: result.status,
      rowCount: result.newRows,
      message: result.message,
      sampleData: result.data.slice(0, 2)
    });

    // Display all fields from first row
    if (result.data.length > 0) {
      console.log('\n📊 Sample Price Detail Data (First Row):');
      console.log(JSON.stringify(result.data[0], null, 2));
    }

    // Save to sample_data
    // writeSampleData('Báo cáo Chi tiết Tài chính (Price Detail By Order ID).json', result.data, 
    //   "DB", "Báo cáo Chi tiết Tài chính (Price Detail By Order ID)", "test-user"
    // );

  } catch (error) {
    console.error('❌ Price Detail processor test failed:', error.message);
    console.error('Stack:', error.stack);
  }
}

// Test 2.8: Transaction Aggregate Processor
async function testTransactionAggregateProcessor() {
  console.log('\n========== TEST 2.8: Transaction Aggregate Processor ==========');

  const testParams = {
    templateName: "Báo cáo Giao dịch (Tổng hợp theo Đơn - Chạy nhanh)",
    chunk: {
      accountsToProcess: [{
        id: "7494888844653660383",
        name: "Caraluna Jewelry",
      }]
    },
    startDate: "2025-08-01",
    endDate: "2025-12-31",
    selectedFields: [
      "order_id",
      "revenue_settled",
      "settlement_amount",
      "platform_commission",
      "transaction_fee",
      "affiliate_commission",
      "sfp_service_fee",
      "shipping_fee_deduction",
      "other_fees",
      "transaction_types_found"
    ]
  };

  try {
    console.log('📋 Test Parameters:', JSON.stringify(testParams, null, 2));
    console.log('\n⚠️  Note: This will make real API calls.');
    console.log('⚠️  To skip real API test, press Ctrl+C now.\n');


    const result = await processTiktokShopJob(
      testParams,
      ACCESS_TOKEN,
      'test_user_id',
      mockLogger,
      true
    );

    console.log('✅ Transaction Aggregate Processor Result:', {
      status: result.status,
      rowCount: result.newRows,
      message: result.message,
      sampleData: result.data.slice(0, 2)
    });

    // Display all fields from first row
    if (result.data.length > 0) {
      console.log('\n📊 Sample Transaction Aggregate Data (First Row):');
      console.log(JSON.stringify(result.data[0], null, 2));
    }

    // Save to sample_data
    // writeSampleData('transaction_aggregate_sample.json', {
    //   timestamp: new Date().toISOString(),
    //   templateName: testParams.templateName,
    //   dateRange: {
    //     startDate: testParams.startDate,
    //     endDate: testParams.endDate
    //   },
    //   status: result.status,
    //   rowCount: result.newRows,
    //   message: result.message,
    //   sampleRows: result.data.slice(0, 5), 
    //   allData: result.data
    // });

  } catch (error) {
    console.error('❌ Transaction Aggregate processor test failed:', error.message);
    console.error('Stack:', error.stack);
  }
}

// Test 2.9: Transaction by Statement Processor
async function testTransactionByStatementProcessor() {
  console.log('\n========== TEST 2.9: Transaction by Statement Processor ==========');

  const testParams = {
    templateName: "Báo cáo Giao dịch theo Kỳ Quyết toán (Transaction by Statement)",
    chunk: {
      accountsToProcess: [{
        id: "7494888844653660383",
        name: "Caraluna Jewelry",
      }]
    },
    startDate: "2025-08-01",
    endDate: "2025-12-31",
    selectedFields: [
      "Statement ID", "Order ID", "SKU ID", "Transaction ID", "shop_name", "Transaction Type", "Transaction Time", "Order Create Time", "Currency", "Settlement Amount",
      "Revenue Amount", "Shipping Cost Amount", "Fee & Tax Amount", "Adjustment Amount", "Subtotal Before Disc.", "Refund Subtotal Before Disc.", "Seller Discount", "Seller Discount Refund", "COD Service Fee", "Refund COD Service Fee",
      "Actual Shipping Fee", "Shipping Fee Discount", "Customer Paid Shipping", "Return Shipping Fee", "Replacement Shipping Fee", "Exchange Shipping Fee", "Signature Confirmation Fee", "Shipping Insurance Fee", "Return Shipping Label Fee", "Seller Self Shipping Fee",
      "Return Shipping Paid by Buyer", "Failed Delivery Subsidy", "Free Shipping Fee", "Free Return Subsidy", "Platform Commission", "Referral Fee", "Refund Admin Fee", "Transaction Fee", "Credit Card Handling Fee", "Affiliate Commission",
      "Affiliate Com. Before PIT", "Affiliate Partner Com.", "Affiliate Ads Com.", "SFP Service Fee", "Live Specials Fee", "Bonus Cashback Fee", "Mall Service Fee", "Voucher Xtra Fee", "Flash Sales Fee", "Cofunded Promotion Fee",
      "Pre-order Fee", "TSP Commission", "DT Handling Fee", "EPR POB Fee", "Fee Per Item Sold", "Seller Paylater Fee", "Cofunded Creator Bonus", "Dynamic Commission", "External Affiliate Fee", "VN Fix Infrastructure Fee",
      "Affiliate Com. Deposit", "Affiliate Com. Release", "Tap Shop Ads Com.", "Shipping Guarantee Fee", "Installation Service Fee", "Campaign Resource Fee", "VAT Amount", "Import VAT", "Customs Duty", "Customs Clearance",
      "SST Amount", "GST Amount", "IVA Amount", "ISR Amount", "Anti-dumping Duty", "Local VAT", "PIT Amount"
    ]
  };

  try {
    console.log('📋 Test Parameters:', JSON.stringify(testParams, null, 2));
    console.log('\n⚠️  Note: This will make real API calls and may take several minutes.');
    console.log('⚠️  To skip real API test, press Ctrl+C now.\n');


    const result = await processTiktokShopJob(
      testParams,
      ACCESS_TOKEN,
      'test_user_id',
      mockLogger,
      true
    );

    console.log('✅ Transaction by Statement Processor Result:', {
      status: result.status,
      rowCount: result.newRows,
      message: result.message,
      sampleData: result.data.slice(0, 2)
    });

    // Display all fields from first row
    if (result.data.length > 0) {
      console.log('\n📊 Sample Transaction by Statement Data (First Row):');
      console.log(JSON.stringify(result.data[0], null, 2));
    }

    // Save to sample_data
    // writeSampleData('Báo cáo Giao dịch theo Kỳ Quyết toán (Transaction by Statement).json', result.data,
    //   "DB", "Báo cáo Giao dịch theo Kỳ Quyết toán (Transaction by Statement)", "test-user"
    // );

  } catch (error) {
    console.error('❌ Transaction by Statement processor test failed:', error.message);
    console.error('Stack:', error.stack);
  }
}

// Test 2.10: Shop Performance Processor
async function testShopPerformanceProcessor() {
  console.log('\n========== TEST 2.10: Shop Performance Processor ==========');

  const testParams = {
    templateName: "Báo cáo Hiệu suất Shop (Shop Performance)",
    chunk: {
      accountsToProcess: [{
        id: "7494888844653660383",
        name: "Caraluna Jewelry",
      }]
    },
    startDate: "2025-11-01",
    endDate: "2025-12-31",
    selectedFields: [
      "Start Date", "End Date", "shop_name", "GMV Amount", "GMV Currency", "Refund Amount", "Avg Order Value", "Orders", "SKU Orders", "Units Sold",
      "Buyers", "Cancellations & Returns", "Product Impressions", "Product Page Views", "Avg Product Page Visitors"
    ]
  };

  try {
    console.log('📋 Test Parameters:', JSON.stringify(testParams, null, 2));
    console.log('\n⚠️  Note: This will make real API calls.');
    console.log('⚠️  To skip real API test, press Ctrl+C now.\n');


    const result = await processTiktokShopJob(
      testParams,
      ACCESS_TOKEN,
      'test_user_id',
      mockLogger,
      true
    );

    console.log('✅ Shop Performance Processor Result:', {
      status: result.status,
      rowCount: result.newRows,
      message: result.message,
      sampleData: result.data.slice(0, 2)
    });

    // Display all fields from first row
    if (result.data.length > 0) {
      console.log('\n📊 Sample Shop Performance Data (First Row):');
      console.log(JSON.stringify(result.data[0], null, 2));
    }

    // Save to sample_data
    // writeSampleData('Báo cáo Hiệu suất Shop (Shop Performance).json', result.data, "DB", 
    //   "Báo cáo Hiệu suất Shop (Shop Performance)", "test-user"
    // );

  } catch (error) {
    console.error('❌ Shop Performance processor test failed:', error.message);
    console.error('Stack:', error.stack);
  }
}

// Test 2.11: Product Performance Processor
async function testProductPerformanceProcessor() {
  console.log('\n========== TEST 2.11: Product Performance Processor ==========');

  const testParams = {
    templateName: "Báo cáo Chi tiết Sản phẩm (Product Performance Detail)",
    chunk: {
      accountsToProcess: [{
        id: "7494888844653660383",
        name: "Caraluna Jewelry",
      }]
    },
    startDate: "2025-11-01",
    endDate: "2025-12-31",
    selectedFields: [
      "Product Name", "Product ID", "SKU ID", "shop_name", "Start Date", "End Date", "GMV Amount", "GMV Currency", "Orders", "Units Sold",
      "Impressions", "Page Views", "Click Through Rate", "Avg Page Visitors", "GMV (Live)", "Units Sold (Live)", "Impressions (Live)", "Page Views (Live)", "CTR (Live)", "GMV (Video)",
      "Units Sold (Video)", "Impressions (Video)", "Page Views (Video)", "CTR (Video)", "GMV (Shopping Center)", "Units Sold (Shopping Center)", "Impressions (Shopping Center)", "Page Views (Shopping Center)", "CTR (Shopping Center)"
    ]
  };

  try {
    console.log('📋 Test Parameters:', JSON.stringify(testParams, null, 2));
    console.log('\n⚠️  Note: This will make real API calls and may take several minutes.');
    console.log('⚠️  Products will be fetched and processed in batches of 40.');
    console.log('⚠️  To skip real API test, press Ctrl+C now.\n');

    const result = await processTiktokShopJob(
      testParams,
      ACCESS_TOKEN,
      'test_user_id',
      mockLogger,
      true
    );

    console.log('✅ Product Performance Processor Result:', {
      status: result.status,
      rowCount: result.newRows,
      message: result.message,
      sampleData: result.data.slice(0, 2) // First 2 rows
    });

    // Display all fields from first row
    if (result.data.length > 0) {
      console.log('\n📊 Sample Product Performance Data (First Row):');
      console.log(JSON.stringify(result.data[0], null, 2));
    }

    // Save to sample_data
    // writeSampleData('Báo cáo Chi tiết Sản phẩm (Product Performance Detail).json', result.data,
    //   "DB", "Báo cáo Chi tiết Sản phẩm (Product Performance Detail)", "test-user"
    // );

  } catch (error) {
    console.error('❌ Product Performance processor test failed:', error.message);
    console.error('Stack:', error.stack);
  }
}

// Test 3: Template Configuration
async function testTemplateConfig() {
  console.log('\n========== TEST 3: Template Configuration ==========');

  try {
    const { getTiktokShopTemplateConfigByName } = await import("../../../src/services/tiktokshop/helpers.js");

    const templates = [
      "Báo cáo Đơn hàng (Đầy đủ - Có cờ lọc)",
      "Báo cáo Đơn hàng (Tổng hợp 1 dòng/đơn)",
      "Báo cáo Đơn hàng (Chi tiết 1 dòng/SP)"
    ];

    for (const templateName of templates) {
      const config = getTiktokShopTemplateConfigByName(templateName);
      if (config) {
        console.log(`✅ Template found: "${templateName}"`);
        console.log(`   Type: ${config.type}`);
        console.log(`   Field groups: ${Object.keys(config.selectable_fields).length}`);
      } else {
        console.log(`❌ Template not found: "${templateName}"`);
      }
    }

  } catch (error) {
    console.error('❌ Template config test failed:', error.message);
  }
}

// Test 4: Environment Variables
async function testEnvironmentVariables() {
  console.log('\n========== TEST 4: Environment Variables ==========');

  const requiredVars = [
    'TIKTOK_SHOP_APP_KEY',
    'TIKTOK_SHOP_SECRET',
    'TIKTOK_SHOP_BASE_URL'
  ];

  for (const varName of requiredVars) {
    const value = process.env[varName];
    if (value) {
      console.log(`✅ ${varName}: ${value.substring(0, 20)}...`);
    } else {
      console.log(`❌ ${varName}: NOT SET`);
    }
  }
}

async function testGetAllTiktokProductIds() {
  let shopInfo = {
    id: "7494888844653660383",
    name: "Caraluna Jewelry",
  }
  let result = getAllTiktokProductIds(shopInfo, ACCESS_TOKEN, mockLogger);

  console.log(result);
}

// Run all tests
(async () => {
  console.log('🚀 Starting TikTok Shop Module Tests...\n');

  // await testEnvironmentVariables();
  await test_getShopCipher();
  // await testTemplateConfig();
  await testRefreshToken();
  await testOrderProcessorFullData(); // ok
  // await testOrderProcessor1Row1Order(); // ok
  // await testOrderProcessor1Row1Prod(); // ok
  // await testSettlementProcessor(); //ok
  // await testTransactionByOrderProcessor(); //ok
  // await testPriceDetailProcessor(); //ok
  // await testTransactionAggregateProcessor() // processor này cần sửa logic
  // await testTransactionByStatementProcessor(); //ok
  // await testShopPerformanceProcessor(); //ok
  // await testProductPerformanceProcessor(); //ok
  // await testGetAllTiktokProductIds();


  console.log('\n✨ All tests completed!\n');
})();