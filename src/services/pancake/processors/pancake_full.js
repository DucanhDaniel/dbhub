import { fetchConversations, fetchConversationsAds, buildPhoneMap } from './pancake_report.js';
import { toUnixTimestamp } from '../helpers.js';

const PAN_ADS_ONLY_FIELDS = [
  "PSID", "Ad Clicks", "Is Banned",
  "Assignee Names", "Assignee IDs", "Recent Seen Users",
  "Recent Phone Numbers"
];

export async function processFullReport(pageId, pageToken, options, taskId, task_logger) {
    const { startDate, endDate, selectedFields } = options;
    const since = toUnixTimestamp(startDate);
    const until = toUnixTimestamp(endDate, true);
    const pageName = options.pageNames ? options.pageNames[pageId] : pageId;
    const needPhone = selectedFields.includes("Recent Phone Numbers");

    // 1. Fetch Ads Data for merge
    const localAdsMap = {};
    try {
        const adsRows = await fetchConversationsAds(pageId, pageToken, since, until, pageName);
        adsRows.forEach(row => {
            const convId = row["Conversation ID"];
            if (!convId) return;
            const d = {};
            PAN_ADS_ONLY_FIELDS.forEach(f => { d[f] = row[f] || ""; });
            localAdsMap[convId] = d;
        });
    } catch (e) {
        console.error(`[Pancake Full] Ads fetch error for ${pageId}: ${e.message}`);
    }

    // 2. Build Phone Map (Lookback 365 days as per GS)
    let localPhoneMap = null;
    if (needPhone) {
        const phoneLookbackDays = 365;
        const phoneSince = since - (phoneLookbackDays * 86400);
        try {
            localPhoneMap = await buildPhoneMap(pageId, pageToken, phoneSince, until);
        } catch (e) {
            console.error(`[Pancake Full] Phone map build error for ${pageId}: ${e.message}`);
        }
    }

    // 3. Fetch Conversations
    let convRows = [];
    try {
        convRows = await fetchConversations(pageId, pageToken, since, until, pageName, localPhoneMap);
    } catch (e) {
        console.error(`[Pancake Full] Conversations fetch error for ${pageId}: ${e.message}`);
        return [];
    }

    // 4. Merge
    const mergedRows = convRows.map(row => {
        const adsData = localAdsMap[row["Conversation ID"]] || {};
        PAN_ADS_ONLY_FIELDS.forEach(field => {
            const adsVal = adsData[field] || "";
            const currVal = row[field] || "";
            if (field === "Recent Phone Numbers") {
                if (!currVal && adsVal) row[field] = adsVal;
            } else {
                if (adsVal && !currVal) row[field] = adsVal;
            }
        });
        
        // Filter and order fields based on selectedFields
        const ordered = {};
        selectedFields.forEach(h => {
            ordered[h] = (row[h] !== undefined && row[h] !== null) ? row[h] : "";
        });
        return ordered;
    });

    return mergedRows;
}
