import { processPancakeJob } from '../src/services/pancake/index.js';
import { PANCAKE_REPORT_TEMPLATES_STRUCTURE } from '../src/services/pancake/constants.js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();
dotenv.config({ path: '.env.tokens', override: true });

/**
 * Mock Task Logger
 */
const mockTaskLogger = {
    info: (msg) => console.log(`[INF] ${msg}`),
    error: (msg) => console.error(`[ERR] ${msg}`),
    warn: (msg) => console.warn(`[WRN] ${msg}`)
};

async function runTest() {
    // -------------------------------------------------------------
    // REPLACE THESE WITH REAL VALUES FOR TESTING
    // -------------------------------------------------------------
    const USER_TOKEN = process.env.PANCAKE_USER_TOKEN;
    const PAGE_ID = "358446067363279"; // Example Page ID
    // -------------------------------------------------------------


    const allTemplates = PANCAKE_REPORT_TEMPLATES_STRUCTURE.flatMap(group => group.templates);

    for (const template of allTemplates) {
        console.log(`\n>>> Testing Template: ${template.name} (${template.id})`);

        // Flatten selectable_fields to get all fields for this template
        const selectedFields = [];
        for (const category in template.config.selectable_fields) {
            selectedFields.push(...template.config.selectable_fields[category]);
        }

        const testParams = {
            templateName: template.name,
            startDate: "2026-03-01",
            endDate: "2026-03-05",
            pageIds: [PAGE_ID],
            selectedFields: selectedFields,
            taskId: `TEST-${template.id}`
        };

        try {
            const result = await processPancakeJob(testParams, USER_TOKEN, "user-123", mockTaskLogger);

            console.log(`Result: ${result.status} | Rows: ${result.newRows}`);

            if (result.data && result.data.length > 0) {
                // Write to JSON file
                const outputDir = path.join(process.cwd(), 'data', 'pancake');
                if (!fs.existsSync(outputDir)) {
                    fs.mkdirSync(outputDir, { recursive: true });
                }
                const fileName = `${template.id.toLowerCase()}.json`;
                const outputPath = path.join(outputDir, fileName);
                fs.writeFileSync(outputPath, JSON.stringify(result.data, null, 2), 'utf8');
                console.log(`[SUCCESS] Saved to: ${fileName}`);
            } else {
                console.log("[INFO] No data returned for this template.");
            }
        } catch (err) {
            console.error(`[ERROR] Template ${template.name} failed:`, err.message);
        }
    }

    console.log("\n=== All Tests Completed ===");
}

runTest();
