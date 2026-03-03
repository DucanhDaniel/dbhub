
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { processFacebookV2Job } from '../../../src/services/facebook_v2/index.js';
import { writeToFile } from '../../../src/services/facebook_v2/helper.js';

// Load environment variables
dotenv.config();

const ACCESS_TOKEN = process.env.FACEBOOK_ACCESS_TOKEN;

// Minimal task_logger mock
const task_logger = {
    log: (msg) => console.log(`[LOG]   ${msg}`),
    info: (msg) => console.log(`[INFO]  ${msg}`),
    warn: (msg) => console.warn(`[WARN]  ${msg}`),
    error: (msg) => console.error(`[ERROR] ${msg}`),
};

const TEST_ACCOUNTS = [
    { id: "act_650248897235348", name: "Cara Luna 2" }
];

const START_DATE = "2025-12-01";
const END_DATE = "2025-12-31";

// Ensure data directory exists
function ensureDataDir() {
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);
    return dataDir;
}

// Run a single test case
async function runCase(testName, templateName, selectedFields) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`[TEST] ${testName}`);
    console.log(`  Template : ${templateName}`);
    console.log(`  Accounts : ${TEST_ACCOUNTS.map(a => a.name).join(', ')}`);
    console.log(`  Date     : ${START_DATE} → ${END_DATE}`);
    console.log('='.repeat(60));

    try {
        const result = await processFacebookV2Job(
            {
                taskId: `test-${Date.now()}`,
                templateName,
                accountsToProcess: TEST_ACCOUNTS,
                startDate: START_DATE,
                endDate: END_DATE,
                selectedFields,
            },
            ACCESS_TOKEN,
            "test@example.com",
            task_logger,
            false // writeData = false → chỉ lấy data, không ghi DB
        );

        const data = result?.data ?? [];
        const totalSpend = data.reduce((sum, row) => sum + parseFloat(row.spend || 0), 0);

        console.log(`  ✅ Rows      : ${data.length}`);
        console.log(`  ✅ Total Spend: ${totalSpend.toFixed(2)}`);

        const dataDir = ensureDataDir();
        const outputPath = path.join(dataDir, `${templateName.replace(/[\\/]/g, '_')}.json`);
        writeToFile(outputPath, data);
        console.log(`  📄 Saved to  : ${outputPath}`);

    } catch (error) {
        console.error(`  ❌ FAILED: ${error.message}`);
        if (process.env.DEBUG) console.error(error.stack);
    }
}

async function runAllTests() {
    console.log("🚀 Facebook V2 index.js — Integration Test");
    console.log(`   Access Token: ${ACCESS_TOKEN ? '✅ Present' : '❌ MISSING'}`);

    if (!ACCESS_TOKEN) {
        console.error("Error: FACEBOOK_ACCESS_TOKEN is missing in .env file");
        process.exit(1);
    }

    // --- FAD_PERFORMANCE (GenericReporter) ---
    await runCase(
        "Campaign Overview (FAD_PERFORMANCE)",
        "Campaign Overview Report",
        [
            "campaign_id", "campaign_name", "account_id", "account_name",
            "date_start", "date_stop",
            "spend", "impressions", "clicks", "ctr", "cpc", "cpm",
            "New Messaging Connections", "Cost per New Messaging",
            "Leads", "Cost Leads",
            "Purchases", "Cost Purchases", "Purchase Value", "Purchase ROAS",
            "Hoàn tất đăng ký", "Chi phí / Hoàn tất đăng ký",
            "ThruPlay", "Chi phí / ThruPlay",
        ]
    );

    // --- FAD_PERFORMANCE_AD (GenericReporter) ---
    await runCase(
        "Ad Performance (FAD_PERFORMANCE_AD)",
        "Ad Performance Report",
        [
            "id", "name", "adset_id", "adset_name", "campaign_id", "campaign_name",
            "account_id", "account_name", "date_start", "date_stop",
            "status", "effective_status",
            "spend", "impressions", "reach", "clicks", "ctr", "cpc", "cpm", "frequency",
            "New Messaging Connections", "Cost per New Messaging",
            "Leads", "Cost Leads",
            "Purchases", "Cost Purchases", "Purchase Value", "Purchase ROAS",
            "Hoàn tất đăng ký", "Chi phí / Hoàn tất đăng ký",
            "ThruPlay", "Chi phí / ThruPlay",
            "Post comments", "Link clicks", "Cost per unique link click",
            "Landing page views", "Cost per landing page view",
            "Adds to cart", "Cost per add to cart",
            "Checkouts Initiated", "Cost per checkout initiated",
        ]
    );

    // --- FAD_ACCOUNT_DAILY (DailyReporter) ---
    await runCase(
        "Account Daily Report (FAD_ACCOUNT_DAILY)",
        "Account Daily Report",
        [
            "account_id", "account_name", "account_currency",
            "date_start", "date_stop",
            "spend", "impressions", "clicks", "cpc", "cpm", "ctr", "reach", "frequency",
            "New Messaging Connections", "Cost per New Messaging",
            "Leads", "Cost Leads",
            "Purchases", "Cost Purchases", "Purchase Value", "Purchase ROAS",
            "Hoàn tất đăng ký", "Chi phí / Hoàn tất đăng ký",
            "ThruPlay", "Chi phí / ThruPlay",
            "Post comments", "Link clicks", "Cost per unique link click",
            "Leads Conversion Value",
            "Landing page views", "Cost per landing page view",
            "Adds to cart", "Cost per add to cart",
            "Checkouts Initiated", "Cost per checkout initiated",
        ]
    );

    // --- FAD_AD_DAILY (DailyReporter) ---
    await runCase(
        "Ad Daily Report (FAD_AD_DAILY)",
        "Ad Daily Report",
        [
            "id", "name", "adset_id", "adset_name", "campaign_id", "campaign_name",
            "account_id", "account_name", "date_start", "date_stop",
            "status", "effective_status",
            "spend", "impressions", "reach", "clicks", "ctr", "cpc", "cpm", "frequency",
            "New Messaging Connections", "Cost per New Messaging",
            "Leads", "Cost Leads",
            "Purchases", "Cost Purchases", "Purchase Value", "Purchase ROAS",
            "Hoàn tất đăng ký", "Chi phí / Hoàn tất đăng ký",
            "ThruPlay", "Chi phí / ThruPlay",
            "Post comments", "Link clicks",
            "Landing page views", "Cost per landing page view",
            "Page Likes", "Cost Page Likes",
        ]
    );

    // --- FAD_AD_CREATIVE_DAILY (DailyReporter) ---
    await runCase(
        "Ad Creative Daily (FAD_AD_CREATIVE_DAILY)",
        "Ad Creative Daily Report",
        [
            "id", "name", "adset_id", "adset_name", "campaign_id", "campaign_name",
            "account_id", "account_name", "date_start", "date_stop",
            "status", "effective_status",
            "creative_id", "page_name", "creative_title", "creative_body",
            "creative_thumbnail_url", "creative_link",
            "spend", "impressions", "reach", "clicks", "ctr", "cpc", "cpm", "frequency",
            "Post comments", "Link clicks",
            "New Messaging Connections", "Cost per New Messaging",
            "Leads", "Cost Leads",
            "Purchases", "Cost Purchases", "Purchase Value", "Purchase ROAS",
            "Hoàn tất đăng ký", "Chi phí / Hoàn tất đăng ký",
            "ThruPlay", "Chi phí / ThruPlay",
        ]
    );

    // --- FAD_CAMPAIGN_BY_AGE (BreakdownReporter) ---
    await runCase(
        "Campaign Performance by Age (FAD_CAMPAIGN_BY_AGE)",
        "Campaign Performance by Age",
        [
            "campaign_id", "campaign_name", "account_id", "account_name",
            "date_start", "date_stop", "age",
            "spend", "impressions", "clicks", "ctr", "cpc", "cpm",
            "New Messaging Connections", "Cost per New Messaging",
            "Leads", "Cost Leads",
            "Purchases", "Cost Purchases", "Purchase Value", "Purchase ROAS",
            "Hoàn tất đăng ký", "Chi phí / Hoàn tất đăng ký",
            "ThruPlay", "Chi phí / ThruPlay",
        ]
    );

    // --- FAD_CAMPAIGN_BY_HOUR (BreakdownReporter) ---
    await runCase(
        "Campaign Performance by Hour (FAD_CAMPAIGN_BY_HOUR)",
        "Campaign Performance by Hour (Audience Time)",
        [
            "campaign_id", "campaign_name", "account_id", "account_name",
            "date_start", "date_stop", "hour_of_day",
            "spend", "impressions", "clicks", "ctr", "cpc", "cpm",
            "New Messaging Connections", "Cost per New Messaging",
            "Leads", "Cost Leads",
            "Purchases", "Cost Purchases", "Purchase Value", "Purchase ROAS",
            "Hoàn tất đăng ký", "Chi phí / Hoàn tất đăng ký",
            "ThruPlay", "Chi phí / ThruPlay",
        ]
    );

    // --- AGE & GENDER_DETAILED_REPORT (DailyReporter) ---
    await runCase(
        "AGE & GENDER Detailed Report",
        "AGE & GENDER_DETAILED_REPORT",
        [
            "date_start", "date_stop", "account_id", "account_name",
            "campaign_id", "campaign_name", "adset_id", "adset_name", "id", "name",
            "age", "gender",
            "creative_id", "creative_thumbnail_url", "creative_link",
            "spend", "impressions", "reach", "clicks", "cpc", "cpm", "ctr", "frequency",
            "inline_link_clicks", "outbound_clicks",
            "New Messaging Connections", "Cost per New Messaging",
            "Post comments", "Post engagements", "Post reactions",
            "Landing page views", "Cost per landing page view",
            "ThruPlay", "Chi phí / ThruPlay",
            "Video Views (25%)", "Video Views (50%)", "Video Views (75%)", "Video Views (95%)", "Video Views (100%)",
        ]
    );

    // --- LOCATION_DETAILED_REPORT (DailyReporter) ---
    await runCase(
        "Location Detailed Report",
        "LOCATION_DETAILED_REPORT",
        [
            "date_start", "date_stop", "account_id", "account_name",
            "campaign_id", "campaign_name", "adset_id", "adset_name", "id", "name",
            "country", "region",
            "creative_id", "creative_thumbnail_url",
            "spend", "impressions", "reach", "clicks", "cpc", "cpm", "ctr", "frequency",
            "inline_link_clicks", "outbound_clicks",
            "New Messaging Connections", "Cost per New Messaging",
            "Post comments", "Post engagements",
            "Landing page views", "Cost per landing page view",
            "ThruPlay",
        ]
    );

    console.log(`\n${'='.repeat(60)}`);
    console.log("✅ All test cases completed.");
    console.log('='.repeat(60));
}

runAllTests();
