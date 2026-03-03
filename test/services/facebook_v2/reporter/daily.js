
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { FacebookDailyReporter } from '../../../../src/services/facebook_v2/processors_v2/daily_reporter.js';
import { writeToFile } from '../../../../src/services/facebook_v2/helper.js';

// Load environment variables
dotenv.config();

const ACCESS_TOKEN = process.env.FACEBOOK_ACCESS_TOKEN;

async function runTest() {
    console.log("Starting Facebook Daily Reporter Test...");

    if (!ACCESS_TOKEN) {
        console.error("Error: FACEBOOK_ACCESS_TOKEN is missing in .env file");
        process.exit(1);
    }

    const reporter = new FacebookDailyReporter({
        accessToken: ACCESS_TOKEN,
        email: "test@example.com"
    });

    const templateName = "AGE & GENDER_DETAILED_REPORT";
    const accounts = [
        { id: "act_650248897235348", name: "Cara Luna 2" }
    ];

    try {
        console.log(`Fetching report for template: ${templateName}`);

        const selectedFields = [
            "date_start", "date_stop", "account_id", "account_name",
            "campaign_name", "adset_name", "ad_name", "id",
            "adset_bid_strategy", "adset_bid_amount",
            "age", "gender",
            "creative_id", "creative_name", "creative_thumbnail_url", "creative_link",
            "spend", "impressions", "reach", "clicks",
            "cpc", "cpm", "ctr", "frequency",
            "inline_link_clicks", "unique_inline_link_clicks",
            "outbound_clicks", "unique_outbound_clicks",
            "inline_link_click_ctr", "outbound_click_ctr",
            "Messaging conversations started", "New messaging contacts",
            "Cost per messaging conversation started",
            "Post engagements", "Post reactions", "Post comments",
            "Post saves", "Post shares", "Photo views",
            "Landing page views", "Cost per landing page view",
            "ThruPlay", "Chi phí / ThruPlay",
            "Video Views (25%)", "Video Views (50%)",
            "Video Views (75%)", "Video Views (95%)", "Video Views (100%)"
        ];

        const data = await reporter.getReport(
            accounts,
            "2025-12-31", // Start Date
            "2025-12-31", // End Date
            templateName,
            selectedFields
        );

        console.log(`Got ${data.length} rows`);

        let totalSpend = 0;
        for (const val of data) {
            totalSpend += parseFloat(val.spend || 0);
        }
        console.log("Total Spend: ", totalSpend);

        // Ensure data directory exists
        const dataDir = path.join(process.cwd(), 'data');
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir);
        }

        const outputFilename = path.join(dataDir, `${templateName}.json`);
        writeToFile(outputFilename, data);

    } catch (error) {
        console.error("Test failed:", error);
    }
}

runTest();
