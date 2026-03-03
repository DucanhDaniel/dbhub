
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { FacebookGenericReporter } from '../../../../src/services/facebook_v2/processors_v2/generic_reporter.js';
import { writeToFile } from '../../../../src/services/facebook_v2/helper.js';

// Load environment variables
dotenv.config();

const ACCESS_TOKEN = process.env.FACEBOOK_ACCESS_TOKEN;

async function runTest() {
    console.log("Starting Facebook Generic Reporter Test...");

    if (!ACCESS_TOKEN) {
        console.error("Error: FACEBOOK_ACCESS_TOKEN is missing in .env file");
        process.exit(1);
    }

    const reporter = new FacebookGenericReporter({
        accessToken: ACCESS_TOKEN,
        email: "test@example.com"
    });

    const templateName = "Ad Creative Report";
    const accounts = [
        { id: "act_650248897235348", name: "Cara Luna 2" }
    ];

    try {
        console.log(`Fetching report for template: ${templateName}`);

        const selectedFields = [
            "id", "name", "adset_id", "adset_name", "campaign_id", "campaign_name", "account_id", "account_name", "status", "effective_status",
            "creative_id", "actor_id", "page_name", "creative_title", "creative_body", "creative_thumbnail_url", "creative_thumbnail_raw_url", "creative_link", "spend", "impressions",
            "Leads", "Cost Leads", "reach", "clicks", "ctr", "cpc", "cpm", "New Messaging Connections", "Cost per New Messaging", "New Messaging Connections (N)",
            "Cost per New Messaging (N)", "Purchases", "Purchase Value", "Purchase ROAS", "Hoàn tất đăng ký", "Chi phí / Hoàn tất đăng ký", "ThruPlay", "Chi phí / ThruPlay", "date_start", "date_stop"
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
