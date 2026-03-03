/**
 * Facebook Generic Performance Reporter
 * Lấy dữ liệu tổng hợp (không breakdown theo ngày) từ Facebook Graph API.
 * Hỗ trợ level: account, campaign, adset, ad.
 *
 * Khác biệt với Daily Reporter:
 * - KHÔNG có time_increment → lấy tổng cho toàn bộ time range
 * - Dùng nested insights: /{accountId}/{level}s?fields=id,name,...,insights.time_range(...){}
 * - Mỗi account chỉ cần 1 request (không chia date chunks)
 */

import { FacebookAdsBaseReporter } from './base_reporter.js';
import { CONVERSION_METRICS_MAP, EFFECTIVE_STATUS_FILTERS } from '../constants.js';

class FacebookGenericReporter extends FacebookAdsBaseReporter {
    constructor(options) {
        super(options);
        this.pageMap = {};
    }

    // ==================== URL BUILDER ====================

    /**
     * Tạo URL cho performance report (nested insights, không time_increment).
     *
     * PERFORMANCE MODE:
     * - URL: /{accountId}/{level}s?fields=id,name,...,insights.time_range(...){{metric1,metric2}}
     * - Không có time_increment
     * - insights chỉ trả về 1 record tổng hợp cho toàn bộ khoảng thời gian
     *
     * @param {Object} account - {id, name}
     * @param {string} startDate - YYYY-MM-DD
     * @param {string} endDate - YYYY-MM-DD
     * @param {string} level - ad | adset | campaign | account
     * @param {Object} templateConfig - Template configuration
     * @param {Array<string>} selectedFields - Selected fields
     * @returns {string} Relative URL
     */
    _createNestedLevelUrl(account, startDate, endDate, level, templateConfig, selectedFields) {
        const objectFieldsKey = `${level}_fields`;
        const apiObjectFields = templateConfig[objectFieldsKey] || [];

        const finalObjectFields = new Set(['id', 'name']);
        const finalInsightFields = new Set(['account_id']);
        let needsCreativeFields = false;

        // Process selected fields
        for (const field of selectedFields) {
            if (field.startsWith('creative_') || field === 'page_name' || field === 'actor_id') {
                needsCreativeFields = true;
            }

            if (field in CONVERSION_METRICS_MAP) {
                const metricInfo = CONVERSION_METRICS_MAP[field];
                const apiField = metricInfo.api_field || '';
                const parentField = metricInfo.parent_field;

                if (apiField.startsWith('actions:') || apiField === 'actions') {
                    finalInsightFields.add('actions');
                } else if (apiField.startsWith('action_values:')) {
                    finalInsightFields.add('action_values');
                } else if (apiField.startsWith('cost_per_action_type:')) {
                    finalInsightFields.add('cost_per_action_type');
                } else if (apiField === 'purchase_roas') {
                    finalInsightFields.add('purchase_roas');
                } else if (parentField) {
                    finalInsightFields.add(parentField);
                } else if (apiField) {
                    finalInsightFields.add(apiField);
                }
            } else if (field === 'campaign_name' || field === 'campaign_id') {
                finalObjectFields.add('campaign{name,id}');
            } else if (field === 'objective' && level === 'campaign') {
                finalObjectFields.add('objective');
            } else if (level === 'ad' && (field === 'adset_name' || field === 'adset_id')) {
                finalObjectFields.add('adset{name,id}');
            } else if (apiObjectFields.includes(field)) {
                finalObjectFields.add(field);
            } else if (templateConfig.insight_fields && templateConfig.insight_fields.includes(field)) {
                finalInsightFields.add(field);
            }
        }

        // Add creative fields if needed (ad level only)
        if (needsCreativeFields && level === 'ad') {
            const creativeField = apiObjectFields.find(f => f.startsWith('creative{'));
            if (creativeField) {
                finalObjectFields.add(creativeField);
            }
        }

        // Build nested insights field string — PERFORMANCE MODE: time_range only, NO time_increment
        const timeRangeParam = `time_range({'since':'${startDate}','until':'${endDate}'})`;
        const insightFieldsStr = Array.from(finalInsightFields).join(',');
        const objectFieldsStr = Array.from(finalObjectFields).join(',');

        const fieldsStr = `${objectFieldsStr},insights.${timeRangeParam}{${insightFieldsStr}}`;

        // Build params
        const params = new URLSearchParams();
        params.set('fields', fieldsStr);
        params.set('limit', '200');

        // Add effective_status filter
        const statusFilter = EFFECTIVE_STATUS_FILTERS[level];
        if (statusFilter) {
            params.set('effective_status', JSON.stringify(statusFilter));
        }

        const url = `${account.id}/${level}s?${params.toString()}`;
        return url;
    }

    // ==================== REQUEST PREPARATION ====================

    /**
     * Chuẩn bị tất cả requests ban đầu.
     * PERFORMANCE MODE: 1 request per account (không chia date chunks).
     *
     * @param {Array<Object>} accountsToProcess
     * @param {string} startDate
     * @param {string} endDate
     * @param {string} level
     * @param {Object} templateConfig
     * @param {Array<string>} selectedFields
     * @returns {Array<Object>} Requests
     */
    _prepareInitialRequests(accountsToProcess, startDate, endDate, level, templateConfig, selectedFields) {
        const allRequests = [];

        for (const account of accountsToProcess) {
            const url = this._createNestedLevelUrl(
                account, startDate, endDate, level, templateConfig, selectedFields
            );

            allRequests.push({
                url,
                metadata: {
                    account,
                    level,
                    startDate,
                    endDate,
                }
            });
        }

        return allRequests;
    }

    // ==================== RESPONSE PROCESSING ====================

    /**
     * Xử lý response cho performance report.
     *
     * Mỗi object (ad/adset/campaign) có một nested `insights.data[0]` chứa tổng hợp metrics.
     * Không có breakdown theo ngày.
     *
     * @param {Object} responseBody
     * @param {Object} requestMetadata
     * @param {Array<string>} selectedFields
     * @returns {Array<Object>} Extracted rows
     */
    _processResponse(responseBody, requestMetadata, selectedFields) {
        const extractedRows = [];
        const level = requestMetadata.level;

        for (const item of responseBody.data || []) {
            // Base object fields (exclude nested objects)
            const finalRow = {};
            for (const [k, v] of Object.entries(item)) {
                if (!['insights', 'creative', 'campaign', 'adset'].includes(k)) {
                    finalRow[k] = v;
                }
            }

            // Merge insights data (performance: only 1 record — the aggregated total)
            const insightData = item.insights?.data || [];
            if (insightData.length > 0) {
                Object.assign(finalRow, insightData[0]);
            }

            // Process creative fields
            if (item.creative) {
                const creative = item.creative;
                finalRow.creative_id = creative.id || '';
                finalRow.actor_id = String(creative.actor_id || '');
                finalRow.page_name = this.pageMap[String(creative.actor_id || '')] || 'Page không xác định';
                finalRow.creative_title = creative.title || '';
                finalRow.creative_body = creative.body || '';

                const thumbnailUrl = creative.thumbnail_url || '';
                finalRow.creative_thumbnail_url = thumbnailUrl ? `=IMAGE("${thumbnailUrl}")` : '';
                finalRow.creative_thumbnail_raw_url = thumbnailUrl;

                const storyId = creative.object_story_id || '';
                finalRow.creative_link = storyId ? `https://facebook.com/${storyId}` : '';
            }

            // Map campaign ID/Name
            if (level === 'campaign') {
                // if (!finalRow.campaign_id && finalRow.id) finalRow.campaign_id = finalRow.id;
                // if (!finalRow.campaign_name && finalRow.name) finalRow.campaign_name = finalRow.name;
            } else if (item.campaign) {
                finalRow.name = item.campaign.name;
                finalRow.id = item.campaign.id;
            }

            // Map adset ID/Name
            if (item.adset) {
                finalRow.name = item.adset.name;
                finalRow.id = item.adset.id;
            }

            // Add account info
            finalRow.account_id = requestMetadata.account.id;
            finalRow.account_name = requestMetadata.account.name;

            // Date range (PERFORMANCE: full time range, not per-day)
            finalRow.date_start = requestMetadata.startDate;
            finalRow.date_stop = requestMetadata.endDate;

            // Flatten action metrics
            extractedRows.push(this._flattenActionMetrics(finalRow, selectedFields));
        }

        return extractedRows;
    }

    /**
     * Extract pagination URLs (top-level only, no nested insights pagination).
     *
     * @param {Object} responseBody
     * @param {Object} requestMetadata
     * @returns {Array<Object>} Next wave requests
     */
    _extractPaginationUrls(responseBody, requestMetadata) {
        const paginationRequests = [];

        const nextUrl = responseBody.paging?.next;
        if (nextUrl) {
            paginationRequests.push({
                url: FacebookAdsBaseReporter._getRelativeUrl(nextUrl),
                metadata: requestMetadata
            });
        }

        return paginationRequests;
    }

    /**
     * Xử lý tất cả responses từ một wave.
     *
     * @param {Array<Object>} allResponses
     * @param {Array<string>} selectedFields
     * @returns {Object} { dataRows, nextWaveRequests, failedRequests }
     */
    _processWaveResponses(allResponses, selectedFields) {
        const dataRows = [];
        const nextWaveRequests = [];
        const failedRequests = [];

        for (const response of allResponses) {
            const requestMetadata = response.metadata;

            if (response.status_code !== 200) {
                const errorDetail = response.error || {};

                if (response.status_code === 403 || response.status_code === 400) {
                    throw new Error(errorDetail.message || `HTTP ${response.status_code}`);
                }

                this._reportProgress(
                    `\n  ✗ Request thất bại:\n` +
                    `     Status Code: ${response.status_code}\n` +
                    `     URL: ${response.original_url || 'N/A'}\n` +
                    `     Error: ${errorDetail.message || 'Unknown error'}\n` +
                    `     Type: ${errorDetail.type || 'N/A'} | Code: ${errorDetail.code || 'N/A'}`
                );

                if (response.status_code >= 500 && response.status_code < 600) {
                    failedRequests.push({
                        url: response.original_url,
                        metadata: requestMetadata
                    });
                }
                continue;
            }

            const responseBody = response.data;
            if (!responseBody) {
                console.warn('Response có status 200 nhưng không có data');
                continue;
            }

            const rows = this._processResponse(responseBody, requestMetadata, selectedFields);
            dataRows.push(...rows);

            const paginationUrls = this._extractPaginationUrls(responseBody, requestMetadata);
            nextWaveRequests.push(...paginationUrls);
        }

        return { dataRows, nextWaveRequests, failedRequests };
    }

    /**
     * Retry failed requests.
     *
     * @param {Array<Object>} failedRequests
     * @param {Array<string>} selectedFields
     * @returns {Promise<Array<Object>>} Additional data rows
     */
    async _retryFailedRequests(failedRequests, selectedFields) {
        if (failedRequests.length === 0) {
            return [];
        }

        console.info(`\n===== RETRY ${failedRequests.length} failed requests =====`);
        await new Promise(resolve => setTimeout(resolve, 3000));

        const BATCH_SIZE = 10;
        const MAX_RETRIES = 3;
        const allDataRows = [];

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

                for (let i = 0; i < responseJson.results.length; i++) {
                    const result = responseJson.results[i];
                    const queueItem = currentBatch[result.request_index ?? i];

                    if (result.status_code === 200 && result.data) {
                        result.metadata = queueItem.metadata;
                        result.original_url = queueItem.url;

                        const waveResult = this._processWaveResponses([result], selectedFields);
                        allDataRows.push(...waveResult.dataRows);

                        // Handle pagination
                        for (const nextReq of waveResult.nextWaveRequests) {
                            queue.push({ url: nextReq.url, metadata: nextReq.metadata, retryCount: 0 });
                        }
                    } else {
                        if (queueItem.retryCount < MAX_RETRIES) {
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

        console.info(`✓ Retry complete: ${allDataRows.length} rows`);
        return allDataRows;
    }

    // ==================== MAIN FUNCTION ====================

    /**
     * Lấy Performance Report data (tổng hợp theo time range, không breakdown ngày).
     *
     * @param {Array<Object>} accountsToProcess - [{id, name}, ...]
     * @param {string} startDate - YYYY-MM-DD
     * @param {string} endDate - YYYY-MM-DD
     * @param {string} templateName - Template name
     * @param {Array<string>} selectedFields - Fields to retrieve
     * @returns {Promise<Array<Object>>} List of data rows
     */
    async getReport(accountsToProcess, startDate, endDate, templateName, selectedFields) {
        const templateConfig = FacebookAdsBaseReporter.getFacebookTemplateConfigByName(templateName);

        if (!templateConfig) {
            throw new Error(`Template '${templateName}' not found`);
        }

        const level = templateConfig.api_params.level;

        console.info(`Bắt đầu lấy Performance Report: ${startDate} → ${endDate}`);
        console.info(`Template: ${templateName}, Level: ${level}`);
        this._reportProgress('Bắt đầu lấy Performance Report...', 5);

        // Load page map if needed
        if (selectedFields.includes('page_name')) {
            console.info('Loading page map...');
            this.pageMap = await this.getAccessiblePageMap();
        }

        // Prepare initial requests (1 per account, no date chunks)
        const allInitialRequests = this._prepareInitialRequests(
            accountsToProcess, startDate, endDate, level, templateConfig, selectedFields
        );

        console.info(`✓ Đã chuẩn bị ${allInitialRequests.length} requests ban đầu.`);
        this._reportProgress(`Đã chuẩn bị ${allInitialRequests.length} requests`, 10);

        // Process wave-by-wave (pagination at top level)
        let requestsForCurrentWave = allInitialRequests;
        let waveCount = 1;
        const allDataRows = [];
        const allFailedRequests = [];

        while (requestsForCurrentWave.length > 0) {
            this._reportProgress(`Đang xử lý đợt ${waveCount}...`, Math.min(20 + waveCount * 10, 85));

            const allResponsesForWave = await this._executeWave(
                requestsForCurrentWave,
                FacebookAdsBaseReporter.DEFAULT_BATCH_SIZE,
                FacebookAdsBaseReporter.DEFAULT_SLEEP_TIME,
                waveCount
            );

            const waveResult = this._processWaveResponses(allResponsesForWave, selectedFields);

            allDataRows.push(...waveResult.dataRows);
            allFailedRequests.push(...waveResult.failedRequests);

            console.info(`--> Đợt ${waveCount}: ${waveResult.dataRows.length} dòng.`);

            requestsForCurrentWave = waveResult.nextWaveRequests;
            waveCount += 1;
        }

        // Retry failed requests
        if (allFailedRequests.length > 0) {
            console.info(`\n⚠ Có ${allFailedRequests.length} requests thất bại. Bắt đầu retry...`);
            const retryRows = await this._retryFailedRequests(allFailedRequests, selectedFields);
            allDataRows.push(...retryRows);
            console.info(`✓ Retry đã thêm ${retryRows.length} rows`);
        }

        const filteredDataRows = allDataRows.map(row => {
            const filtered = {};
            for (const key of Object.keys(row)) {
                if (selectedFields.includes(key)) {
                    filtered[key] = row[key];
                }
            }
            return filtered;
        });

        console.info(`✓ Hoàn thành: ${allDataRows.length} rows`);
        this._reportProgress('Hoàn thành!', 100);

        return filteredDataRows;
    }
}

export { FacebookGenericReporter };
