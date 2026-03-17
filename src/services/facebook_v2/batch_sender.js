import axios from 'axios';

const BATCH_SIZE = 50;

function summarizeRateLimits(allSubRequestHeaders) {
    const accountDetailsDict = {};
    let maxAppUsage = 0.0;

    for (const headersList of allSubRequestHeaders) {
        if (!headersList || headersList.length === 0) continue;

        const headersDict = {};
        for (const h of headersList) {
            headersDict[(h.name || '').toLowerCase()] = h.value;
        }

        let throttleData = {};
        try {
            throttleData = JSON.parse(headersDict['x-fb-ads-insights-throttle'] || '{}');
        } catch (e) {}

        let bucData = {};
        try {
            bucData = JSON.parse(headersDict['x-business-use-case-usage'] || '{}');
        } catch (e) {}

        const appUsagePct = throttleData.app_id_util_pct || 0.0;
        if (typeof appUsagePct === 'number') {
            maxAppUsage = Math.max(maxAppUsage, appUsagePct);
        }

        for (const [accId, entries] of Object.entries(bucData)) {
            const accountKey = `act_${accId}`;
            if (!accountDetailsDict[accountKey]) {
                accountDetailsDict[accountKey] = {
                    insights_usage_pct: 0.0,
                    eta_seconds: 0,
                    business_use_cases: []
                };
            }

            if (Array.isArray(entries)) {
                accountDetailsDict[accountKey].business_use_cases.push(...entries);
                let maxEta = 0;
                for (const e of entries) {
                    const eta = e.estimated_time_to_regain_access || 0;
                    if (eta > maxEta) maxEta = eta;
                }
                accountDetailsDict[accountKey].eta_seconds = Math.max(
                    accountDetailsDict[accountKey].eta_seconds, maxEta
                );
            }

            const accUsagePct = throttleData.acc_id_util_pct || 0.0;
            if (typeof accUsagePct === 'number') {
                accountDetailsDict[accountKey].insights_usage_pct = Math.max(
                    accountDetailsDict[accountKey].insights_usage_pct,
                    accUsagePct
                );
            }
        }
    }

    return {
        app_usage_pct: maxAppUsage,
        account_details: Object.entries(accountDetailsDict).map(([accountKey, details]) => ({
            account_id: accountKey.replace('act_', ''),
            insights_usage_pct: details.insights_usage_pct,
            eta_seconds: details.eta_seconds,
            business_use_cases: details.business_use_cases
        }))
    };
}

async function _sendSingleChunk(chunkUrls, accessToken, apiVersion, timeoutSec, chunkOffset) {
    const normalizedUrls = chunkUrls.map(url => url.replace(/^\/+/, ''));
    const apiUrl = `https://graph.facebook.com/${apiVersion}`;
    
    const batchPayload = normalizedUrls.map(u => ({ method: 'GET', relative_url: u }));

    const payload = {
        access_token: accessToken,
        batch: JSON.stringify(batchPayload),
        include_headers: 'true'
    };

    let rawData;
    try {
        const resp = await axios.post(apiUrl, payload, {
            headers: { 'Content-Type': 'application/json' },
            timeout: timeoutSec * 1000
        });
        rawData = resp.data;
    } catch (e) {
        throw new Error(`Facebook API request failed: ${e.message}`);
    }

    if (!Array.isArray(rawData)) {
        throw new Error('Unexpected response format from Facebook (not a list).');
    }

    const processedResults = [];
    const allHeaders = [];

    for (let i = 0; i < rawData.length; i++) {
        const item = rawData[i];
        const globalIndex = chunkOffset + i;
        const result = {
            request_index: globalIndex,
            requested_url: normalizedUrls[i],
            status_code: item ? item.code : 500,
            data: null,
            error: item ? null : { message: 'NULL response from Facebook' }
        };

        if (item) {
            try {
                const bodyStr = item.body || '{}';
                const body = JSON.parse(bodyStr);
                const headers = item.headers || [];
                allHeaders.push(headers);

                if (result.status_code === 200) {
                    result.data = body;
                    result.error = null;
                } else {
                    result.error = body.error || body;
                }
            } catch (e) {
                result.error = { message: 'Response body is not valid JSON.' };
            }
        } else {
            allHeaders.push([]);
        }

        processedResults.push(result);
    }

    return { processedResults, allHeaders };
}

export async function sendBatchRequest(relativeUrls, accessToken, apiVersion = 'v24.0', timeoutSec = 120) {
    if (!accessToken) throw new Error('access_token is required.');
    
    if (!relativeUrls || relativeUrls.length === 0) {
        return {
            results: [],
            summary: {
                success_count: 0,
                error_count: 0,
                rate_limits: { app_usage_pct: 0.0, account_details: [] }
            }
        };
    }

    const allResults = [];
    const allHeaders = [];
    const totalChunks = Math.ceil(relativeUrls.length / BATCH_SIZE);

    for (let chunkIdx = 0; chunkIdx < totalChunks; chunkIdx++) {
        const offset = chunkIdx * BATCH_SIZE;
        const chunkUrls = relativeUrls.slice(offset, offset + BATCH_SIZE);
        
        try {
            const { processedResults, allHeaders: chunkHeaders } = await _sendSingleChunk(
                chunkUrls, accessToken, apiVersion, timeoutSec, offset
            );
            allResults.push(...processedResults);
            allHeaders.push(...chunkHeaders);
        } catch (e) {
            console.error(`Chunk ${chunkIdx + 1} failed entirely: ${e.message}`);
            for (let i = 0; i < chunkUrls.length; i++) {
                allResults.push({
                    request_index: offset + i,
                    requested_url: chunkUrls[i].replace(/^\/+/, ''),
                    status_code: 500,
                    data: null,
                    error: { message: `Chunk request failed: ${e.message}` }
                });
            }
        }
    }

    allResults.sort((a, b) => a.request_index - b.request_index);

    const successCount = allResults.filter(r => r.status_code === 200).length;
    const errorCount = allResults.length - successCount;

    return {
        results: allResults,
        summary: {
            success_count: successCount,
            error_count: errorCount,
            rate_limits: summarizeRateLimits(allHeaders)
        }
    };
}
