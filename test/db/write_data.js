import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { writeDataToDatabase } from '../../src/db/dataWriter.js';

// Load .env to ensure database connection is ready
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Main script to read JSON data and write it to the database.
 */
async function main() {
    // Hardcoded values as requested
    const templateName = "Ad Creative Daily Report";
    const userId = "test_usr_id"; // Representative user ID

    // Resolve path to the JSON file
    const jsonPath = path.resolve(__dirname, '../../data/fpt_school/ketqua.json');

    console.log(`\n--- Starting Data Import ---`);
    console.log(`Source File:  ${jsonPath}`);
    console.log(`Template:     "${templateName}"`);
    console.log(`User ID:      "${userId}"`);

    // 1. Check if the file exists
    if (!fs.existsSync(jsonPath)) {
        console.error(`Error: File not found at ${jsonPath}`);
        return;
    }

    // 2. Read and parse JSON
    let dataRows;
    try {
        const rawData = fs.readFileSync(jsonPath, 'utf8');
        dataRows = JSON.parse(rawData);

        if (!Array.isArray(dataRows)) {
            console.error("Error: JSON content must be an array of objects.");
            return;
        }
        console.log(`Data Loaded:  ${dataRows.length} rows found.`);
    } catch (parseError) {
        console.error(`Error parsing JSON: ${parseError.message}`);
        return;
    }

    // 3. Invoke writeDataToDatabase
    try {
        console.log(`\nWriting data to database...`);
        const result = await writeDataToDatabase(templateName, dataRows, userId);

        if (result.success) {
            console.log(`Success: Wrote ${result.count} rows to the database.\n`);
        } else {
            console.error(`DB Write Failed: ${result.error}\n`);
        }
    } catch (dbError) {
        console.error(`Unexpected Database Error: ${dbError.message}\n`);
    }
}

// Execute the main function
main().catch((err) => {
    console.error("Fatal Error:", err);
    process.exit(1);
});
