import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { refreshTiktokShopToken, getAuthorizedShops, getAllTiktokProductIds } from "../../../src/services/tiktokshop/api.js";
import { processTiktokShopJob } from "../../../src/services/tiktokshop/index.js";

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

/**
 * Helper function to write test output to sample_data folder
 * @param {string} filename - Output filename
 * @param {Object} data - Data to write
 */
function writeSampleData(filename, data) {
  const filepath = path.join(SAMPLE_DATA_DIR, filename);
  fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');
  console.log(`💾 Saved sample data to: ${filepath}`);
}

// Test 1: Refresh Token
async function testRefreshToken() {
  console.log('\n========== TEST 1: Refresh Token ==========');
  try {
    const result = await refreshTiktokShopToken(process.env.TIKTOK_SHOP_EXAMPLE_REFRESH_TOKEN);
    console.log('✅ Token refresh successful:', {
      access_token: result.access_token.substring(0, 20) + '...',
      expires_in: result.expires_in
    });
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
async function testOrderProcessor() {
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
      "Order ID",
      "Order Status",
      "Product Name",
      "Total Amount",
      "Created Time"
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
      false
    );
    
    console.log('✅ Processor Result:', {
      status: result.status,
      rowCount: result.newRows,
      message: result.message,
      sampleData: result.data.slice(0, 2)
    });

    // Save to sample_data
    writeSampleData('order_report_sample.json', {
      timestamp: new Date().toISOString(),
      templateName: testParams.templateName,
      status: result.status,
      rowCount: result.newRows,
      message: result.message,
      sampleRows: result.data.slice(0, 5),
      allData: result.data
    });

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
      false 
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
    writeSampleData('settlement_report_sample.json', {
      timestamp: new Date().toISOString(),
      templateName: testParams.templateName,
      dateRange: {
        startDate: testParams.startDate,
        endDate: testParams.endDate
      },
      status: result.status,
      rowCount: result.newRows,
      message: result.message,
      sampleRows: result.data.slice(0, 5), 
      allData: result.data
    });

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
    startDate: "2025-12-01",
    endDate: "2025-12-31",
    selectedFields: [
      "order_id",
      "sku_id",
      "sku_name",
      "product_name",
      "quantity",
      "statement_id",
      "currency",
      "settlement_amount",
      "revenue_amount",
      "shipping_cost_amount",
      "fee_tax_amount",
      "subtotal_before_discount",
      "seller_discount",
      "actual_shipping_fee",
      "platform_commission",
      "order_create_time",
      "order_update_time"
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
      false 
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
    writeSampleData('transaction_by_order_sample.json', {
      timestamp: new Date().toISOString(),
      templateName: testParams.templateName,
      dateRange: {
        startDate: testParams.startDate,
        endDate: testParams.endDate
      },
      status: result.status,
      rowCount: result.newRows,
      message: result.message,
      sampleRows: result.data.slice(0, 5), 
      allData: result.data
    });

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
    startDate: "2025-12-01",
    endDate: "2025-12-31",
    selectedFields: [
      "order_id",
      "currency",
      "total_amount",
      "payment_amount",
      "net_price_amount",
      "sku_list_price",
      "sku_sale_price",
      "sub_total",
      "subtotal_deduction_seller",
      "subtotal_deduction_platform",
      "voucher_deduction_seller",
      "voucher_deduction_platform",
      "tax_amount",
      "tax_rate",
      "subtotal_tax_amount",
      "original_shipping_fee",
      "shipping_fee",
      "shipping_seller_discount",
      "shipping_platform_discount",
      "cod_fee"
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
      false 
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
    writeSampleData('price_detail_sample.json', {
      timestamp: new Date().toISOString(),
      templateName: testParams.templateName,
      dateRange: {
        startDate: testParams.startDate,
        endDate: testParams.endDate
      },
      status: result.status,
      rowCount: result.newRows,
      message: result.message,
      sampleRows: result.data.slice(0, 5), 
      allData: result.data
    });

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
      false 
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
    writeSampleData('transaction_aggregate_sample.json', {
      timestamp: new Date().toISOString(),
      templateName: testParams.templateName,
      dateRange: {
        startDate: testParams.startDate,
        endDate: testParams.endDate
      },
      status: result.status,
      rowCount: result.newRows,
      message: result.message,
      sampleRows: result.data.slice(0, 5), 
      allData: result.data
    });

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
    startDate: "2025-11-01",
    endDate: "2025-12-31",
    selectedFields: [
      "statement_id",
      "transaction_id",
      "order_id",
      "sku_id",
      "transaction_type",
      "currency",
      "settlement_amount",
      "revenue_amount",
      "shipping_cost_amount",
      "fee_tax_amount",
      "subtotal_before_discount",
      "seller_discount",
      "actual_shipping_fee",
      "platform_commission",
      "transaction_fee",
      "affiliate_commission",
      "transaction_time",
      "order_create_time",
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
      false 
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
    writeSampleData('transaction_by_statement_sample.json', {
      timestamp: new Date().toISOString(),
      templateName: testParams.templateName,
      dateRange: {
        startDate: testParams.startDate,
        endDate: testParams.endDate
      },
      status: result.status,
      rowCount: result.newRows,
      message: result.message,
      sampleRows: result.data.slice(0, 5), 
      allData: result.data
    });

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
      "shop_name",
      "start_date",
      "end_date",
      "gmv_amount",
      "gmv_currency",
      "refund_amount",
      "avg_order_value",
      "orders",
      "sku_orders",
      "units_sold",
      "buyers",
      "cancellations_and_returns",
      "product_impressions",
      "product_page_views",
      "avg_product_page_visitors"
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
      false 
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
    writeSampleData('shop_performance_sample.json', {
      timestamp: new Date().toISOString(),
      templateName: testParams.templateName,
      dateRange: {
        startDate: testParams.startDate,
        endDate: testParams.endDate
      },
      status: result.status,
      rowCount: result.newRows,
      message: result.message,
      sampleRows: result.data.slice(0, 5), 
      allData: result.data
    });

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
      "shop_name",
      "product_name",
      "product_id",
      "sku_ids",
      "start_date",
      "end_date",
      "gmv_amount",
      "gmv_currency",
      "orders",
      "units_sold",
      "impressions",
      "page_views",
      "avg_page_visitors",
      "click_through_rate",
      "gmv_live",
      "units_sold_live",
      "impressions_live",
      "page_views_live",
      "ctr_live",
      "gmv_video",
      "units_sold_video",
      "impressions_video",
      "page_views_video",
      "ctr_video",
      "gmv_shopping_center",
      "units_sold_shopping_center",
      "impressions_shopping_center",
      "page_views_shopping_center",
      "ctr_shopping_center"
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
      false // Don't write to database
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
    writeSampleData('product_performance_sample.json', {
      timestamp: new Date().toISOString(),
      templateName: testParams.templateName,
      dateRange: {
        startDate: testParams.startDate,
        endDate: testParams.endDate
      },
      status: result.status,
      rowCount: result.newRows,
      message: result.message,
      sampleRows: result.data.slice(0, 5), // First 5 rows
      allData: result.data // Full dataset
    });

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
  let result  = getAllTiktokProductIds(shopInfo, ACCESS_TOKEN, mockLogger);

  await console.log(result);
}

// Run all tests
(async () => {
  console.log('🚀 Starting TikTok Shop Module Tests...\n');

  // await testEnvironmentVariables();
  // await test_getShopCipher();
  // await testTemplateConfig();
  // await testRefreshToken();
  // await testOrderProcessor();
  // await testSettlementProcessor();
  // await testTransactionByOrderProcessor();
  // await testPriceDetailProcessor();
  // await testTransactionAggregateProcessor() // processor này cần sửa logic
  // await testTransactionByStatementProcessor();
  // await testShopPerformanceProcessor();
  await testProductPerformanceProcessor();
  // await testGetAllTiktokProductIds();


  console.log('\n✨ All tests completed!\n');
})();