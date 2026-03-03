/**
 * Enhanced Facebook Daily Reporter V2
 * Two-Phase Fetching Strategy với ID-based metadata:
 * 1. Fetch insights data (with filtering) → Get list of IDs
 * 2. Extract unique IDs from insights
 * 3. Fetch metadata for those specific IDs only
 * 4. Join by ID
 */

import { FacebookAdsBaseReporter } from './base_reporter.js';
import { CONVERSION_METRICS_MAP } from '../constants.js';

/**
 * Enhanced reporter với ID-based metadata fetching:
 * - Phase 1: /insights endpoint → get object IDs with spend > 0
 * - Phase 2: /{object_id} endpoint → get metadata for specific IDs only
 * - Phase 3: Join by object_id
 */
class FacebookDailyReporter extends FacebookAdsBaseReporter {
    constructor(options) {
        super(options);
        this.pageMap = {};
    }

    // ==================== PHASE 1: INSIGHTS ====================

    /**
     * Create URL for /insights endpoint with spend > 0 filtering.
     *
     * @param {Object} account - Account object {id, name}
     * @param {Object} chunk - Date chunk {start, end}
     * @param {Object} templateConfig - Template configuration
     * @param {Array<string>} selectedFields - Selected fields
     * @returns {string} Insights URL
     */
    _createInsightsUrl(account, chunk, templateConfig, selectedFields) {
        const level = templateConfig.api_params.level;
        const breakdowns = templateConfig.api_params.breakdowns;
        const timeIncrement = templateConfig.api_params.time_increment || 1;

        // Build insight fields
        const insightFields = new Set(['account_id', 'date_start', 'date_stop']);

        // Add level_id field
        insightFields.add(`${level}_id`);

        // Add selected insight fields
        for (const field of selectedFields) {
            if (field in CONVERSION_METRICS_MAP) {
                const parentField = CONVERSION_METRICS_MAP[field].parent_field;
                const apiField = CONVERSION_METRICS_MAP[field].api_field;

                if (parentField) {
                    if (parentField.startsWith('actions:')) {
                        insightFields.add('actions');
                    } else if (parentField.startsWith('action_values:')) {
                        insightFields.add('action_values');
                    } else {
                        insightFields.add(parentField);
                    }
                } else if (apiField) {
                    if (apiField.startsWith('actions:')) {
                        insightFields.add('actions');
                    } else {
                        insightFields.add(apiField);
                    }
                }
            } else if (templateConfig.insight_fields && templateConfig.insight_fields.includes(field)) {
                insightFields.add(field);
            }
        }

        // Add filtering: only spend > 0
        const filtering = JSON.stringify([{
            field: 'spend',
            operator: 'GREATER_THAN',
            value: '0'
        }]);

        // Build params
        const params = new URLSearchParams({
            level: level,
            time_range: JSON.stringify({ since: chunk.start, until: chunk.end }),
            time_increment: timeIncrement,
            fields: Array.from(insightFields).join(','),
            filtering: filtering,
            limit: 500
        });

        // Add breakdowns
        if (breakdowns) {
            if (Array.isArray(breakdowns)) {
                params.set('breakdowns', breakdowns.join(','));
            } else {
                params.set('breakdowns', breakdowns);
            }
        }

        const url = `${account.id}/insights?${params.toString()}`;
        return url;
    }

    // ==================== PHASE 2: METADATA ====================

    /**
     * Create URL for fetching metadata of a single object by its ID.
     *
     * NEW APPROACH: Fetch specific object directly instead of all objects in account.
     * Example: /120241209940710528?fields=id,name,creative{...}
     *
     * BENEFIT: Only fetch metadata for objects with spend > 0
     *
     * @param {string} objectId - The specific object ID
     * @param {string} level - Level (ad, adset, campaign, etc.)
     * @param {Object} templateConfig - Template configuration
     * @returns {string} Metadata URL
     */
    _createMetadataUrlById(objectId, level, templateConfig) {
        const objectFieldsKey = `${level}_fields`;
        const apiObjectFields = templateConfig[objectFieldsKey] || [];

        // Build fields
        const finalFields = new Set(['id', 'name']);
        for (const field of apiObjectFields) {
            finalFields.add(field);
        }

        const params = new URLSearchParams();
        params.set('fields', Array.from(finalFields).join(','));

        const url = `${objectId}?${params.toString()}`;
        return url;
    }

    // ==================== REQUEST PREPARATION ====================

    /**
     * Prepare insights requests (Phase 1)
     * @param {Array<Object>} accountsToProcess - Accounts
     * @param {Array<Object>} dateChunks - Date chunks
     * @param {Object} templateConfig - Template config
     * @param {Array<string>} selectedFields - Selected fields
     * @returns {Array<Object>} Requests
     */
    _prepareInsightsRequests(accountsToProcess, dateChunks, templateConfig, selectedFields) {
        const requests = [];

        for (const account of accountsToProcess) {
            for (const chunk of dateChunks) {
                const url = this._createInsightsUrl(account, chunk, templateConfig, selectedFields);

                requests.push({
                    url: url,
                    metadata: {
                        account: account,
                        level: templateConfig.api_params.level,
                        phase: 'insights',
                        chunk: chunk
                    }
                });
            }
        }

        return requests;
    }

    /**
     * Prepare metadata requests for specific IDs only (Phase 2).
     *
     * NEW: Only fetch metadata for IDs that have insights data (spend > 0).
     *
     * @param {Set<string>} uniqueIds - Set of unique object IDs from insights
     * @param {string} level - Level (ad, adset, campaign, etc.)
     * @param {Object} templateConfig - Template config
     * @returns {Array<Object>} Requests
     */
    _prepareMetadataRequestsByIds(uniqueIds, level, templateConfig) {
        const requests = [];

        for (const objectId of uniqueIds) {
            const url = this._createMetadataUrlById(objectId, level, templateConfig);

            requests.push({
                url: url,
                metadata: {
                    objectId: objectId,
                    level: level,
                    phase: 'metadata'
                }
            });
        }

        console.info(`Prepared ${requests.length} metadata requests for ${level}s`);
        return requests;
    }

    // ==================== UNIQUE ID EXTRACTION ====================

    /**
     * Extract unique object IDs from insights data.
     *
     * @param {Array<Object>} insightsData - List of insight rows
     * @param {string} level - ad, adset, campaign, etc.
     * @returns {Set<string>} Set of unique IDs
     */
    _extractUniqueIdsFromInsights(insightsData, level) {
        const idField = `${level}_id`;
        const uniqueIds = new Set();

        for (const row of insightsData) {
            const objectId = row[idField];
            if (objectId) {
                uniqueIds.add(objectId);
            }
        }

        console.info(`Extracted ${uniqueIds.size} unique ${level} IDs from insights`);
        return uniqueIds;
    }

    // ==================== PAGINATION HELPERS ====================

    /**
     * Extract next URL from cursor-based pagination.
     *
     * @param {Object} responseBody - Response data
     * @param {string} originalUrl - Original request URL
     * @returns {string|null} Next URL or null
     */
    static _extractNextUrlFromCursors(responseBody, originalUrl) {
        const paging = responseBody.paging || {};

        // Method 1: Direct next URL (most common)
        if (paging.next) {
            return paging.next;
        }

        // Method 2: Cursor-based (need to build URL)
        const cursors = paging.cursors || {};
        const afterCursor = cursors.after;

        if (!afterCursor) {
            return null;
        }

        try {
            const url = new URL(originalUrl, 'https://graph.facebook.com');
            const params = new URLSearchParams(url.search);
            params.set('after', afterCursor);
            params.delete('before');
            url.search = params.toString();
            return url.toString();
        } catch (error) {
            console.warn(`Error building cursor URL: ${error.message}`);
            return null;
        }
    }

    // ==================== RESPONSE PROCESSING ====================

    /**
     * Process insights response (Phase 1)
     * @param {Object} responseBody - Response body
     * @param {Object} requestMetadata - Request metadata
     * @param {Array<string>} selectedFields - Selected fields
     * @returns {Array<Object>} Extracted rows
     */
    _processInsightsResponse(responseBody, requestMetadata, selectedFields) {
        const extractedRows = [];
        const level = requestMetadata.level;
        const idField = `${level}_id`;

        for (const item of responseBody.data || []) {
            const flattened = this._flattenActionMetrics(item, selectedFields);

            flattened.account_id = requestMetadata.account.id;
            flattened.account_name = requestMetadata.account.name;

            if (!flattened[idField] && flattened.id) {
                flattened[idField] = flattened.id;
            }

            extractedRows.push(flattened);
        }

        return extractedRows;
    }

    /**
     * Process metadata response for a single object (Phase 2).
     *
     * NOTE: Response is the object itself (not wrapped in {data: [...]})
     * because we fetch by specific object ID.
     *
     * @param {Object} responseBody - Response body (the object itself)
     * @param {Object} requestMetadata - Request metadata
     * @returns {Object} Metadata dict for this object
     */
    _processMetadataResponseById(responseBody, requestMetadata) {
        const item = responseBody;
        const objectId = requestMetadata.objectId;

        const metadata = { id: objectId, name: item.name };

        // Extract nested fields
        if (item.campaign) {
            metadata.campaign_id = item.campaign.id;
            metadata.campaign_name = item.campaign.name;
        }

        if (item.adset) {
            metadata.adset_id = item.adset.id;
            metadata.adset_name = item.adset.name;
            metadata.adset_bid_strategy = item.adset.bid_strategy;

            const bid = item.adset.bid_amount ||
                item.adset.daily_budget ||
                item.adset.lifetime_budget;
            if (bid) {
                metadata.adset_bid_amount = bid;
            }
        }

        if (item.creative) {
            const creative = item.creative;
            metadata.creative_id = creative.id || '';
            metadata.creative_name = creative.name || '';
            metadata.creative_title = creative.title || '';
            metadata.creative_body = creative.body || '';

            const actorId = String(creative.actor_id || '');
            metadata.actor_id = actorId;
            metadata.page_name = this.pageMap[actorId] || 'Page không xác định';

            const thumbnailUrl = creative.thumbnail_url || '';
            metadata.creative_thumbnail_url = thumbnailUrl ? `=IMAGE("${thumbnailUrl}")` : '';
            metadata.creative_thumbnail_raw_url = thumbnailUrl;

            const objectStoryId = creative.object_story_id || '';
            metadata.creative_link = objectStoryId ? `https://facebook.com/${objectStoryId}` : '';
        }

        // Add remaining fields
        for (const [key, value] of Object.entries(item)) {
            if (!['id', 'name', 'campaign', 'adset', 'creative'].includes(key)) {
                metadata[key] = value;
            }
        }

        return metadata;
    }

    // ==================== JOIN LOGIC ====================

    /**
     * Join insights data with metadata.
     *
     * @param {Array<Object>} insightsData - List of insights rows
     * @param {Object} metadataMap - Dict of {object_id: metadata}
     * @param {string} level - ad, adset, campaign, etc.
     * @returns {Array<Object>} Combined data
     */
    _joinInsightsWithMetadata(insightsData, metadataMap, level) {
        const idField = `${level}_id`;
        const joinedData = [];

        for (const insightRow of insightsData) {
            const objectId = insightRow[idField];

            if (!objectId) {
                console.warn(`Missing ${idField} in insight row`);
                joinedData.push(insightRow);
                continue;
            }

            const metadata = metadataMap[objectId] || {};

            // metadata first, insight overrides on conflict
            const combinedRow = { ...metadata, ...insightRow };

            // Rename id → {level}_id, name → {level}_name
            if (combinedRow.id && level !== 'account') {
                combinedRow[`${level}_id`] = combinedRow.id;
                combinedRow[`${level}_name`] = combinedRow.name || '';
            }

            joinedData.push(combinedRow);
        }

        return joinedData;
    }

    // ==================== WAVE PROCESSING ====================

    /**
     * Process wave responses with phase detection.
     *
     * - insights phase: response has {data: [...]} with pagination
     * - metadata phase: response is single object (no pagination)
     *
     * @param {Array<Object>} allResponses - All responses
     * @param {Array<string>} selectedFields - Selected fields
     * @returns {Object} Processing results
     */
    _processWaveResponses(allResponses, selectedFields) {
        const dataRows = [];
        const metadataMap = {};
        const nextWaveRequests = [];
        const failedRequests = [];

        for (const response of allResponses) {
            const metadata = response.metadata;
            const phase = metadata.phase;

            // Handle errors
            if (response.status_code !== 200) {
                const errorData = response.error || {};
                console.warn(`Request failed [${phase}]: ${errorData.message || 'Unknown error'}`);

                failedRequests.push({
                    url: response.original_url,
                    metadata: metadata
                });
                continue;
            }

            const responseBody = response.data;
            if (!responseBody) {
                continue;
            }

            if (phase === 'insights') {
                const rows = this._processInsightsResponse(responseBody, metadata, selectedFields);
                dataRows.push(...rows);

                // Handle cursor-based pagination
                const nextUrl = FacebookDailyReporter._extractNextUrlFromCursors(
                    responseBody,
                    response.original_url || ''
                );

                if (nextUrl) {
                    nextWaveRequests.push({
                        url: FacebookAdsBaseReporter._getRelativeUrl(nextUrl),
                        metadata: metadata
                    });
                }

            } else if (phase === 'metadata') {
                // Single object response — no pagination
                const objectMetadata = this._processMetadataResponseById(responseBody, metadata);
                metadataMap[metadata.objectId] = objectMetadata;
            }
        }

        return {
            dataRows,
            metadataMap,
            nextWaveRequests,
            failedRequests
        };
    }

    /**
     * Retry failed requests với batch processing.
     *
     * @param {Array<Object>} failedRequests - List of failed request dicts
     * @param {Array<string>} selectedFields - Selected fields
     * @returns {Promise<Object>} {dataRows, metadataMap}
     */
    async _retryFailedRequests(failedRequests, selectedFields) {
        if (failedRequests.length === 0) {
            return { dataRows: [], metadataMap: {} };
        }

        const phase = failedRequests[0]?.metadata?.phase || 'unknown';
        console.info(`\n===== RETRY ${phase.toUpperCase()}: ${failedRequests.length} requests =====`);
        await new Promise(resolve => setTimeout(resolve, 3000));

        const BATCH_SIZE = 10;
        const MAX_RETRIES = 3;

        const allDataRows = [];
        const allMetadataMap = {};

        let queue = failedRequests.map(req => ({
            url: req.url,
            metadata: req.metadata,
            retryCount: 0
        }));

        while (queue.length > 0) {
            const currentBatch = queue.slice(0, BATCH_SIZE);
            queue = queue.slice(BATCH_SIZE);

            const batchUrls = currentBatch.map(item => item.url);
            console.info(`➤ Retry batch: ${currentBatch.length} items, ${queue.length} remaining`);

            try {
                const responseJson = await this._sendBatchRequest(batchUrls);

                if (!responseJson || !responseJson.results) {
                    console.error('Batch request failed in retry');
                    for (const item of currentBatch) {
                        if (item.retryCount < MAX_RETRIES) {
                            item.retryCount += 1;
                            queue.push(item);
                        }
                    }
                    await new Promise(resolve => setTimeout(resolve, 5000));
                    continue;
                }

                for (let index = 0; index < responseJson.results.length; index++) {
                    const result = responseJson.results[index];
                    const queueItem = currentBatch[result.request_index ?? index];

                    if (result.status_code === 200 && result.data) {
                        result.metadata = queueItem.metadata;
                        result.original_url = queueItem.url;

                        const waveResult = this._processWaveResponses([result], selectedFields);
                        allDataRows.push(...waveResult.dataRows);
                        Object.assign(allMetadataMap, waveResult.metadataMap);

                        // Handle pagination (insights only)
                        for (const nextReq of waveResult.nextWaveRequests) {
                            queue.push({ url: nextReq.url, metadata: nextReq.metadata, retryCount: 0 });
                        }
                    } else {
                        const errorMsg = result.error?.message || '';
                        const shouldReduce = errorMsg.toLowerCase().includes('reduce the amount of data');

                        if (shouldReduce && queueItem.metadata?.phase === 'insights') {
                            const { urls: reducedUrls } = FacebookAdsBaseReporter._reduceTimeRangeInUrl(queueItem.url, 2);
                            if (reducedUrls.length > 1) {
                                console.info(`  ↔ Splitting into ${reducedUrls.length} smaller requests (reduce data error)`);
                                for (const reducedUrl of reducedUrls) {
                                    queue.push({ url: reducedUrl, metadata: queueItem.metadata, retryCount: 0 });
                                }
                            } else if (queueItem.retryCount < MAX_RETRIES) {
                                queueItem.retryCount += 1;
                                queue.push(queueItem);
                            }
                        } else if (queueItem.retryCount < MAX_RETRIES) {
                            queueItem.retryCount += 1;
                            queue.push(queueItem);
                        }
                    }
                }

            } catch (error) {
                console.error(`Batch error in retry: ${error.message}`);
                for (const item of currentBatch) {
                    if (item.retryCount < MAX_RETRIES) {
                        item.retryCount += 1;
                        queue.push(item);
                    }
                }
            }

            if (queue.length > 0) {
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
        }

        console.info(`✓ Retry complete: ${allDataRows.length} data rows, ${Object.keys(allMetadataMap).length} metadata objects`);

        return { dataRows: allDataRows, metadataMap: allMetadataMap };
    }

    // ==================== MAIN FUNCTION ====================

    /**
     * Main function với ID-based two-phase fetching.
     *
     * @param {Array<Object>} accountsToProcess - Accounts to process
     * @param {string} startDate - Start date (YYYY-MM-DD)
     * @param {string} endDate - End date (YYYY-MM-DD)
     * @param {string} templateName - Template name
     * @param {Array<string>} selectedFields - Selected fields
     * @returns {Promise<Array<Object>>} Final data
     */
    async getReport(accountsToProcess, startDate, endDate, templateName, selectedFields) {
        const templateConfig = FacebookAdsBaseReporter.getFacebookTemplateConfigByName(templateName);
        const level = templateConfig.api_params.level;

        console.info(`Starting ID-based two-phase report: ${startDate} → ${endDate}`);
        this._reportProgress('Bắt đầu lấy dữ liệu...', 5);

        // Load page map if needed
        if (selectedFields.includes('page_name')) {
            this.pageMap = await this.getAccessiblePageMap();
        }

        // Prepare date chunks
        let dateChunks;
        if (templateName === 'LOCATION_DETAILED_REPORT' || templateName === 'AGE & GENDER_DETAILED_REPORT') {
            dateChunks = FacebookAdsBaseReporter._generateMonthlyDateChunks(startDate, endDate, 3);
        } else {
            dateChunks = FacebookAdsBaseReporter._generateMonthlyDateChunks(startDate, endDate, 2);
        }

        console.info('Date chunks:', dateChunks);

        // ===== PHASE 1: FETCH INSIGHTS =====
        console.info('\n===== PHASE 1: FETCHING INSIGHTS =====');
        this._reportProgress('Đang lấy insights data...', 20);

        const insightsRequests = this._prepareInsightsRequests(
            accountsToProcess, dateChunks, templateConfig, selectedFields
        );

        let allInsightsData = [];
        let allInsightsFailed = [];
        let requestsForWave = insightsRequests;
        let waveCount = 1;

        while (requestsForWave.length > 0) {
            console.info(`Processing insights wave ${waveCount}: ${requestsForWave.length} requests`);

            const responses = await this._executeWave(
                requestsForWave,
                FacebookAdsBaseReporter.DEFAULT_BATCH_SIZE,
                FacebookAdsBaseReporter.DEFAULT_SLEEP_TIME,
                waveCount
            );

            const waveResult = this._processWaveResponses(responses, selectedFields);
            allInsightsData.push(...waveResult.dataRows);
            allInsightsFailed.push(...waveResult.failedRequests);
            requestsForWave = waveResult.nextWaveRequests;
            waveCount += 1;
        }

        console.info(`✓ Phase 1 complete: ${allInsightsData.length} rows, ${allInsightsFailed.length} failed`);

        // Retry insights failures
        if (allInsightsFailed.length > 0) {
            console.info(`⚠ Retrying ${allInsightsFailed.length} failed insights requests...`);
            const retryResult = await this._retryFailedRequests(allInsightsFailed, selectedFields);
            allInsightsData.push(...retryResult.dataRows);
            console.info(`✓ Insights retry added ${retryResult.dataRows.length} rows`);
        }

        // Extract unique IDs from insights
        const uniqueIds = this._extractUniqueIdsFromInsights(allInsightsData, level);

        if (uniqueIds.size === 0) {
            console.warn('No IDs found in insights. Returning insights data only.');
            return allInsightsData;
        }

        // ===== PHASE 2: FETCH METADATA BY ID =====
        console.info(`\n===== PHASE 2: FETCHING METADATA FOR ${uniqueIds.size} ${level.toUpperCase()}S =====`);
        this._reportProgress(`Đang lấy metadata cho ${uniqueIds.size} objects...`, 60);


        const combinedMetadata = {};
        let allMetadataFailed = [];
        if (templateName === "Campaign Daily Report") { // Skip metadata requests for Campaign Daily Report cuz FB return ERROR
            requestsForWave = [];
        } else {
            const metadataRequests = this._prepareMetadataRequestsByIds(uniqueIds, level, templateConfig);
            requestsForWave = metadataRequests;
        }
        waveCount = 1;

        // Metadata requests are per-object (no pagination), use larger batch size
        const METADATA_BATCH_SIZE = 35;

        while (requestsForWave.length > 0) {
            console.info(`Processing metadata wave ${waveCount}: ${requestsForWave.length} requests`);

            const responses = await this._executeWave(
                requestsForWave,
                METADATA_BATCH_SIZE,
                FacebookAdsBaseReporter.DEFAULT_SLEEP_TIME,
                waveCount
            );

            const waveResult = this._processWaveResponses(responses, selectedFields);
            Object.assign(combinedMetadata, waveResult.metadataMap);
            allMetadataFailed.push(...waveResult.failedRequests);
            // metadata phase has no pagination → nextWaveRequests always empty
            requestsForWave = waveResult.nextWaveRequests;
            waveCount += 1;
        }

        // Retry metadata failures
        if (allMetadataFailed.length > 0) {
            console.info(`⚠ Retrying ${allMetadataFailed.length} failed metadata requests...`);
            const retryResult = await this._retryFailedRequests(allMetadataFailed, selectedFields);
            Object.assign(combinedMetadata, retryResult.metadataMap);
            console.info(`✓ Metadata retry added ${Object.keys(retryResult.metadataMap).length} objects`);
        }

        console.info(`✓ Phase 2 complete: ${Object.keys(combinedMetadata).length} objects`);

        // ===== PHASE 3: JOIN =====
        console.info('\n===== PHASE 3: JOINING DATA =====');
        this._reportProgress('Đang join data...', 90);

        const finalData = this._joinInsightsWithMetadata(allInsightsData, combinedMetadata, level);

        const filteredDataRows = finalData.map(row => {
            const filtered = {};
            for (const key of Object.keys(row)) {
                if (selectedFields.includes(key)) {
                    filtered[key] = row[key];
                }
            }
            return filtered;
        });


        console.info(`✓ Complete: ${finalData.length} final rows`);
        this._reportProgress('Hoàn thành!', 100);

        return filteredDataRows;
    }
}

export { FacebookDailyReporter };
