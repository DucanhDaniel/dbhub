import request from 'supertest';
import { createApiServer } from '../../../src/api/server.js';
import prisma from '../../../src/db/client.js';
import { authService } from '../../../src/services/auth/auth.service.js';
import { initializeWorker, taskQueue, taskWorker } from '../../../src/core/jobQueue.js';
import logger from '../../../src/utils/logger.js';
import dotenv from 'dotenv';
dotenv.config();
dotenv.config({ path: '.env.tokens', override: true });

const app = createApiServer();

// Test Google Ads account
const TEST_ACCOUNT = {
  id: "9521886125",
  name: "3. Cara Luna (9521886125)",
  mccId: "1767862156"
};

const GOOGLE_ADS_TEST_CASES = [
  {
    name: "Campaign Performance Report",
    taskType: "GOOGLE_ADS_GGA",
    params: {
      templateName: "Campaign Performance Report",
      accountsToProcess: [TEST_ACCOUNT],
      startDate: "2026-01-01",
      endDate: "2026-03-22",
      selectedFields: [
        "campaign_id", "campaign_name", "campaign_status", "advertising_channel_type", "bidding_strategy_type", "budget", "start_date", "end_date", "currency_code", "optimization_score",
        "cost", "impressions", "clicks", "ctr", "cpc", "conversions", "cost_per_conversion", "conversions_value", "value_per_conversion", "all_conversions",
        "all_conversions_value", "date", "device", "ad_network_type"
      ]
    },
  },

  {
    name: "Campaign Click Type Report",
    taskType: "GOOGLE_ADS_GGA",
    params: {
      templateName: "Campaign Click Type Report",
      chunk: {
        accountsToProcess: [TEST_ACCOUNT]
      },
      startDate: "2026-01-01",
      endDate: "2026-03-22",
      selectedFields: [
        "campaign_id", "campaign_name", "campaign_status", "cost", "impressions", "clicks", "ctr", "conversions", "all_conversions", "date",
        "device", "ad_network_type", "click_type"
      ]
    },
  },

  {
    name: "Campaign View-Through Report",
    taskType: "GOOGLE_ADS_GGA",
    params: {
      templateName: "Campaign View-Through Report",
      chunk: {
        accountsToProcess: [TEST_ACCOUNT]
      },
      startDate: "2026-01-01",
      endDate: "2026-03-22",
      selectedFields: [
        "campaign_id", "campaign_name", "campaign_status", "cost", "impressions", "clicks", "view_through_conversions", "date", "device", "ad_network_type"
      ]
    },
  },

  {
    name: "Campaign Conversion Rate",
    taskType: "GOOGLE_ADS_GGA",
    params: {
      templateName: "Campaign Conversion Rate",
      chunk: {
        accountsToProcess: [TEST_ACCOUNT]
      },
      startDate: "2026-01-01",
      endDate: "2026-03-22",
      selectedFields: [
        "campaign_id", "campaign_name", "campaign_status", "clicks", "conversions", "conversions_rate", "cost_per_conversion", "all_conversions", "all_conversions_rate", "date",
        "device"
      ]
    },
  },

  {
    name: "Ad Group Performance Report",
    taskType: "GOOGLE_ADS_GGA",
    params: {
      templateName: "Ad Group Performance Report",
      chunk: {
        accountsToProcess: [TEST_ACCOUNT]
      },
      startDate: "2026-01-01",
      endDate: "2026-03-22",
      selectedFields: [
        "campaign_id", "campaign_name", "adgroup_id", "adgroup_name", "adgroup_status", "currency_code", "cost", "impressions", "clicks", "ctr",
        "cpc", "conversions", "conversions_rate", "cost_per_conversion", "all_conversions", "date", "device", "ad_network_type"
      ]
    },
  },

  {
    name: "Google Ad Performance Report",
    taskType: "GOOGLE_ADS_GGA",
    params: {
      templateName: "Google Ad Performance Report",
      chunk: {
        accountsToProcess: [TEST_ACCOUNT]
      },
      startDate: "2026-01-01",
      endDate: "2026-03-22",
      selectedFields: [
        "campaign_id", "campaign_name", "adgroup_id", "adgroup_name", "ad_id", "ad_name", "ad_status", "cost", "impressions", "clicks",
        "ctr", "cpc", "conversions", "conversions_rate", "cost_per_conversion", "date", "device", "ad_network_type"
      ]
    },
  },

  {
    name: "Age Report",
    taskType: "GOOGLE_ADS_GGA",
    params: {
      templateName: "Age Report",
      chunk: {
        accountsToProcess: [TEST_ACCOUNT]
      },
      startDate: "2026-01-01",
      endDate: "2026-03-22",
      selectedFields: [
        "campaign_id", "campaign_name", "adgroup_id", "adgroup_name", "age_range", "cost", "impressions", "clicks", "ctr", "cpc",
        "conversions", "cost_per_conversion", "all_conversions", "date", "device"
      ]
    },
  },

  {
    name: "Gender Report",
    taskType: "GOOGLE_ADS_GGA",
    params: {
      templateName: "Gender Report",
      chunk: {
        accountsToProcess: [TEST_ACCOUNT]
      },
      startDate: "2026-01-01",
      endDate: "2026-03-22",
      selectedFields: [
        "campaign_id", "campaign_name", "adgroup_id", "adgroup_name", "gender", "cost", "impressions", "clicks", "ctr", "cpc",
        "conversions", "cost_per_conversion", "all_conversions", "date", "device"
      ]
    },
  },

  {
    name: "Location Report",
    taskType: "GOOGLE_ADS_GGA",
    params: {
      templateName: "Location Report",
      chunk: {
        accountsToProcess: [TEST_ACCOUNT]
      },
      startDate: "2026-01-01",
      endDate: "2026-03-22",
      selectedFields: [
        "campaign_id", "campaign_name", "location_id", "location_name", "location_type", "location_status", "cost", "impressions",
        "clicks", "ctr", "conversions", "cost_per_conversion", "all_conversions", "date"
      ]
    },
  },

  {
    name: "Keyword Performance",
    taskType: "GOOGLE_ADS_GGA",
    params: {
      templateName: "Keyword Performance",
      chunk: {
        accountsToProcess: [TEST_ACCOUNT]
      },
      startDate: "2026-01-01",
      endDate: "2026-03-22",
      selectedFields: [
        "campaign_id", "campaign_name", "adgroup_id", "adgroup_name", "keyword", "match_type", "keyword_status", "quality_score", "cost", "impressions",
        "clicks", "ctr", "cpc", "conversions", "cost_per_conversion", "all_conversions", "date", "device"
      ]
    },
  },

  {
    name: "Search Term Report",
    taskType: "GOOGLE_ADS_GGA",
    params: {
      templateName: "Search Term Report",
      chunk: {
        accountsToProcess: [TEST_ACCOUNT]
      },
      startDate: "2026-01-01",
      endDate: "2026-03-22",
      selectedFields: [
        "campaign_id", "campaign_name", "adgroup_id", "adgroup_name", "search_term", "cost", "impressions", "clicks", "ctr", "conversions",
        "cost_per_conversion", "all_conversions", "date", "device"
      ]
    },
  },

  {
    name: "Ad Asset Report",
    taskType: "GOOGLE_ADS_GGA",
    params: {
      templateName: "Ad Asset Report",
      chunk: {
        accountsToProcess: [TEST_ACCOUNT]
      },
      startDate: "2026-01-01",
      endDate: "2026-03-22",
      selectedFields: [
        "campaign_id", "campaign_name", "adgroup_id", "adgroup_name", "ad_id", "asset_id", "asset_name", "asset_type", "asset_text", "image_url",
        "asset_performance", "cost", "impressions", "clicks", "ctr", "all_conversions", "date"
      ]
    },
  },

  {
    name: "Shopping Product Report",
    taskType: "GOOGLE_ADS_GGA",
    params: {
      templateName: "Shopping Product Report",
      chunk: {
        accountsToProcess: [TEST_ACCOUNT]
      },
      startDate: "2026-01-01",
      endDate: "2026-03-22",
      selectedFields: [
        "campaign_id", "campaign_name", "adgroup_id", "adgroup_name", "product_item_id", "product_title", "product_brand", "product_type_l1", "cost", "impressions",
        "clicks", "ctr", "conversions", "conversions_value", "all_conversions", "date"
      ]
    },
  },

  {
    name: "Campaign Impression Share",
    taskType: "GOOGLE_ADS_GGA",
    params: {
      templateName: "Campaign Impression Share",
      chunk: {
        accountsToProcess: [TEST_ACCOUNT]
      },
      startDate: "2026-01-01",
      endDate: "2026-03-22",
      selectedFields: [
        "campaign_id", "campaign_name", "campaign_status", "currency_code", "search_impression_share", "search_top_impression_share", "search_absolute_top_impression_share", "search_budget_lost_impression_share", "search_rank_lost_impression_share", "top_impression_percentage",
        "absolute_top_impression_percentage", "cost", "impressions", "clicks", "date"
      ]
    },
  },

  {
    name: "Ad Group Impression Share",
    taskType: "GOOGLE_ADS_GGA",
    params: {
      templateName: "Ad Group Impression Share",
      chunk: {
        accountsToProcess: [TEST_ACCOUNT]
      },
      startDate: "2026-01-01",
      endDate: "2026-03-22",
      selectedFields: [
        "campaign_id", "campaign_name", "adgroup_id", "adgroup_name", "search_impression_share", "search_rank_lost_impression_share", "cost", "impressions", "clicks",
        "date"
      ]
    },
  }

];

const TEST_USER = {
  username: "gg_tester",
  email: "gg_tester@opendb.com",
  password: "password123",
  settings: {
    // "GOOGLE_ACCESS_TOKEN": process.env.GOOGLE_ACCESS_TOKEN,
    "GOOGLE_REFRESH_TOKEN": process.env.GOOGLE_REFRESH_TOKEN,
    "SAVED_LICENSE_KEY": "VALID-LICENSE"
  }
};

describe('Google Ads Module E2E Test Suite', () => {
  let token;
  let userId;

  beforeAll(async () => {
    initializeWorker();

    // Get or Create User
    let user = await prisma.user.findUnique({ where: { email: TEST_USER.email } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          username: TEST_USER.username,
          email: TEST_USER.email,
          password: await authService.hashPassword(TEST_USER.password),
          settings: TEST_USER.settings
        }
      });
    } else {
      await prisma.user.update({
        where: { id: user.id },
        data: { settings: TEST_USER.settings }
      });
    }
    userId = user.id;
    token = authService.generateAccessToken(user);
  }, 30000);

  afterAll(async () => {
    if (userId) {
      await prisma.taskLog.deleteMany({ where: { userId } });
      await prisma.taskMetric.deleteMany({ where: { userId } });
    }
    await taskQueue.close();

    if (taskWorker) {
      await taskWorker.close();
    }

    await prisma.$disconnect();
  }, 30000);

  // Jest sẽ lặp qua mảng GOOGLE_ADS_TEST_CASES và chạy test cho từng item
  test.each(GOOGLE_ADS_TEST_CASES)('Should process report: $name', async (testCase) => {
    logger.info(`\nDang test template: ${testCase.name}`);

    // 1. Initiate
    const initRes = await request(app)
      .post('/api/v1/task/initiate')
      .set('Authorization', `Bearer ${token}`)
      .send({
        taskType: testCase.taskType,
        description: `E2E Test: ${testCase.name}`,
        params: testCase.params
      });

    if (initRes.statusCode !== 201) console.error(initRes.body);
    expect(initRes.statusCode).toBe(201);
    const taskId = initRes.body.taskId;

    // 2. Execute
    const execRes = await request(app)
      .post('/api/v1/task/execute')
      .set('Authorization', `Bearer ${token}`)
      .send({});
    expect(execRes.statusCode).toBe(202);

    // 3. Poll Status
    let status = 'QUEUED';
    let attempts = 0;
    while (status !== 'COMPLETED' && status !== 'FAILED' && attempts < 60) { // Max 60 attempts (2 phút)
      attempts++;
      await new Promise(r => setTimeout(r, 2000));

      const statusRes = await request(app)
        .get('/api/v1/task/get/status')
        .query({ taskId })
        .set('Authorization', `Bearer ${token}`);

      status = statusRes.body.status;
      // logger.info(`   [${testCase.name}] Poll #${attempts}: ${status}`);
    }

    if (status === 'FAILED') {
      console.error(`❌ Task Failed: ${testCase.name}`);
    }

    expect(status).toBe('COMPLETED');
    logger.info(`✅ Test Passed: ${testCase.name}`);

  }, 180000); // Timeout 3 phút cho mỗi test case 

});
