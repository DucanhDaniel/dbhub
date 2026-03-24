import { fetchGoogleAdsSearchStream } from '../api.js';

/**
 * Processes Google Ads GAQL reports.
 * @param {object} params - Task parameters.
 * @param {object} templateConfig - Config for the specific GAQL template.
 * @param {string} accessToken - Google Ads Access Token.
 * @param {string} developerToken - Google Ads Developer Token.
 * @param {string} jobId - Job ID for logging.
 * @param {object} task_logger - Logging object.
 * @returns {Promise<object>} - { status, data, headers, newRows, message? }.
 */
export async function processGAQLReport(params, templateConfig, accessToken, developerToken, jobId, task_logger) {
  task_logger?.info(`Starting processing for template: ${params.templateName}`);
  
  const accounts = params.accountsToProcess || params.chunk?.accountsToProcess;
  if (!accounts || accounts.length === 0) {
    throw new Error("Missing accountsToProcess for Google Ads report.");
  }
  
  // Gán lại cho logic bên trong fetchGoogleAdsSearchStream dùng properties `accountsToProcess`
  params.accountsToProcess = accounts;

  const { dataToWrite, headers } = await fetchGoogleAdsSearchStream(
    params, 
    templateConfig, 
    accessToken, 
    developerToken, 
    task_logger
  );

  task_logger?.info(`Processed ${dataToWrite.length} rows from Google Ads API.`);

  return { 
    status: "SUCCESS", 
    data: dataToWrite, 
    headers: headers,
    newRows: dataToWrite.length,
    message: "OK."
  };
}
