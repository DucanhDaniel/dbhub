import axios from 'axios';
import { PAN_API_V1, PAN_API_PUB_V1, PAN_API_PUB_V2 } from './constants.js';

const MAX_RETRIES = 3;
const DELAY_MS = 300;

async function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

export async function fetchPancakeApi(url, method = 'get', data = null, headers = {}) {
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
        try {
            const config = {
                url,
                method,
                headers,
                data,
                validateStatus: status => true,
                timeout: 60000
            };
            const response = await axios(config);
            
            if (response.status === 429 || (response.data && response.data.message && response.data.message.includes('Bandwidth quota exceeded'))) {
                if (attempt >= MAX_RETRIES) throw new Error(`Pancake API: Bandwidth quota exceeded after ${MAX_RETRIES} retries.`);
                const waitMs = 3000 * Math.pow(2, attempt);
                console.warn(`[Pancake API] Bandwidth quota exceeded. Retrying ${attempt + 1}/${MAX_RETRIES} in ${waitMs}ms...`);
                await sleep(waitMs);
                continue;
            }

            if (response.status !== 200) {
                throw new Error(`Pancake API Error: ${response.status} - ${JSON.stringify(response.data)}`);
            }

            return response.data;
        } catch (error) {
            if (attempt >= MAX_RETRIES) throw error;
            const waitMs = 3000 * Math.pow(2, attempt);
            console.error(`[Pancake API] Error: ${error.message}. Retrying ${attempt + 1}/${MAX_RETRIES} in ${waitMs}ms...`);
            await sleep(waitMs);
        }
    }
}

export async function getPageToken(pageId, userToken) {
    const url = `${PAN_API_V1}/pages/${pageId}/generate_page_access_token?access_token=${userToken}`;
    const data = await fetchPancakeApi(url, 'post');
    return data.page_access_token || data.access_token || (data.data && data.data.page_access_token) || "";
}

/** 
 * Generic fetcher for Pancake datasets.
 * Handles different pagination styles (last_id, page_number/page_size, offset).
 */
export async function fetchPancakeDataset(config, pageId, pageToken, params = {}) {
    const { endpoint, version, type } = config;
    const baseUrl = version === 'v2' ? PAN_API_PUB_V2 : PAN_API_PUB_V1;
    let url = `${baseUrl}/pages/${pageId}${endpoint}?page_access_token=${pageToken}`;
    
    // Add additional params to URL
    for (const key in params) {
        if (params[key] !== undefined) {
            url += `&${key}=${encodeURIComponent(params[key])}`;
        }
    }

    return await fetchPancakeApi(url);
}
