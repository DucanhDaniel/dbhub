import request from 'supertest';
import { createApiServer } from '../../../src/api/server.js';
import prisma from '../../../src/db/client.js';
import { authService } from '../../../src/services/auth/auth.service.js';
import { initializeWorker, taskQueue, taskWorker } from '../../../src/core/jobQueue.js';
import { FACEBOOK_V2_TEST_CASES, TEST_USER } from './testData.js';
import logger from '../../../src/utils/logger.js';

const app = createApiServer();

// const ACCOUNTS = [
//     { id: "act_948290596967304", name: "t" },
//     // { id: "act_650248897235348", name: "d" },
// ];
// const START_DATE = "2025-12-31";
// const END_DATE = "2025-12-31";


// export const FACEBOOK_V2_TEST_CASES = [

//     {
//         name: "Facebook Billing Report",
//         taskType: "FACEBOOK_FBT",
//         params: {
//             templateName: "FB Billing Data",
//             accountsToProcess: [
//                 { id: 'act_948290596967304', name: 'BM MẠNH SÁO 2' },
//                 // { id : 'act_650248897235348', name: 'Cara Luna 2'}
//             ],
//             endDate: '2025-10-23',
//             startDate: '2025-08-23'
//         }
//     },

//     {
//         name: "Campaign Overview Report",
//         taskType: "FACEBOOK_FAD",
//         params: {
//             templateName: "Campaign Overview Report",
//             startDate: START_DATE, endDate: END_DATE,
//             accountsToProcess: ACCOUNTS,
//             selectedFields: [
//                 "campaign_id", "campaign_name", "objective", "account_id", "account_name", "status", "effective_status", "start_time", "stop_time", "created_time",
//                 "updated_time", "buying_type", "bid_strategy", "spend", "impressions", "reach", "clicks", "cpc", "cpm", "ctr",
//                 "date_start", "date_stop", "New Messaging Connections", "Cost per New Messaging", "New Messaging Connections (N)", "Cost per New Messaging (N)", "Leads", "Cost Leads", "Purchases", "Cost Purchases",
//                 "Purchase Value", "Purchase ROAS", "Website Purchases", "On-Facebook Purchases", "Hoàn tất đăng ký", "Chi phí / Hoàn tất đăng ký", "ThruPlay", "Chi phí / ThruPlay"
//             ],
//         },
//     },

//     {
//         name: "Campaign Performance by AGE & GENDER",
//         taskType: "FACEBOOK_FAD",
//         params: {
//             templateName: "Campaign Performance by AGE & GENDER",
//             startDate: START_DATE, endDate: END_DATE,
//             accountsToProcess: ACCOUNTS,
//             selectedFields: [
//                 "campaign_id", "campaign_name", "account_id", "account_name", "age", "gender", "spend", "New Messaging Connections", "Cost per New Messaging", "New Messaging Connections (N)",
//                 "Cost per New Messaging (N)", "Leads", "Cost Leads", "Purchases", "Cost Purchases", "Purchase Value", "Purchase ROAS", "Website Purchases", "On-Facebook Purchases", "Hoàn tất đăng ký",
//                 "Chi phí / Hoàn tất đăng ký", "ThruPlay", "Chi phí / ThruPlay", "date_start", "date_stop"
//             ],
//         },
//     },

//     {
//         name: "Campaign Performance by Age",
//         taskType: "FACEBOOK_FAD",
//         params: {
//             templateName: "Campaign Performance by Age",
//             startDate: START_DATE, endDate: END_DATE,
//             accountsToProcess: ACCOUNTS,
//             selectedFields: [
//                 "campaign_id", "campaign_name", "account_id", "account_name", "age", "spend", "New Messaging Connections", "Cost per New Messaging", "New Messaging Connections (N)", "Cost per New Messaging (N)",
//                 "Leads", "Cost Leads", "Purchases", "Cost Purchases", "Purchase Value", "Purchase ROAS", "Website Purchases", "On-Facebook Purchases", "Hoàn tất đăng ký", "Chi phí / Hoàn tất đăng ký",
//                 "ThruPlay", "Chi phí / ThruPlay", "date_start", "date_stop"
//             ],
//         },
//     },

//     {
//         name: "Campaign Performance by Gender",
//         taskType: "FACEBOOK_FAD",
//         params: {
//             templateName: "Campaign Performance by Gender",
//             startDate: START_DATE, endDate: END_DATE,
//             accountsToProcess: ACCOUNTS,
//             selectedFields: [
//                 "campaign_id", "campaign_name", "account_id", "account_name", "gender", "spend", "New Messaging Connections", "Cost per New Messaging", "New Messaging Connections (N)", "Cost per New Messaging (N)",
//                 "Leads", "Cost Leads", "Purchases", "Cost Purchases", "Purchase Value", "Purchase ROAS", "Website Purchases", "On-Facebook Purchases", "Hoàn tất đăng ký", "Chi phí / Hoàn tất đăng ký",
//                 "ThruPlay", "Chi phí / ThruPlay", "date_start", "date_stop"
//             ],
//         },
//     },

//     {
//         name: "Campaign Performance by Platform",
//         taskType: "FACEBOOK_FAD",
//         params: {
//             templateName: "Campaign Performance by Platform",
//             startDate: START_DATE, endDate: END_DATE,
//             accountsToProcess: ACCOUNTS,
//             selectedFields: [
//                 "account_id", "account_name", "campaign_id", "campaign_name", "publisher_platform", "platform_position", "date_start", "date_stop", "spend", "impressions",
//                 "clicks", "New Messaging Connections", "Cost per New Messaging", "New Messaging Connections (N)", "Cost per New Messaging (N)", "Leads", "Cost Leads", "Purchases", "Cost Purchases", "Purchase Value",
//                 "Purchase ROAS", "Website Purchases", "On-Facebook Purchases", "Hoàn tất đăng ký", "Chi phí / Hoàn tất đăng ký", "ThruPlay", "Chi phí / ThruPlay"
//             ],
//         },
//     },

//     {
//         name: "Campaign Performance by Region",
//         taskType: "FACEBOOK_FAD",
//         params: {
//             templateName: "Campaign Performance by Region",
//             startDate: START_DATE, endDate: END_DATE,
//             accountsToProcess: ACCOUNTS,
//             selectedFields: [
//                 "campaign_id", "campaign_name", "account_id", "account_name", "region", "spend", "impressions", "clicks", "ctr", "New Messaging Connections",
//                 "Cost per New Messaging", "New Messaging Connections (N)", "Cost per New Messaging (N)", "Leads", "Cost Leads", "Purchases", "Cost Purchases", "Purchase Value", "Website Purchases", "On-Facebook Purchases",
//                 "Hoàn tất đăng ký", "Chi phí / Hoàn tất đăng ký", "ThruPlay", "Chi phí / ThruPlay", "date_start", "date_stop"
//             ],
//         },
//     },

//     {
//         name: "Campaign Performance by Hour (Audience Time)",
//         taskType: "FACEBOOK_FAD",
//         params: {
//             templateName: "Campaign Performance by Hour (Audience Time)",
//             startDate: START_DATE, endDate: END_DATE,
//             accountsToProcess: ACCOUNTS,
//             selectedFields: [
//                 "campaign_id", "campaign_name", "account_id", "account_name", "hour_of_day", "date_start", "date_stop", "spend", "impressions", "clicks",
//                 "ctr", "cpc", "cpm", "New Messaging Connections", "Cost per New Messaging", "New Messaging Connections (N)", "Cost per New Messaging (N)", "Leads", "Cost Leads", "Purchases",
//                 "Cost Purchases", "Purchase Value", "Purchase ROAS", "Hoàn tất đăng ký", "Chi phí / Hoàn tất đăng ký", "ThruPlay", "Chi phí / ThruPlay"
//             ],
//         },
//     },

//     {
//         name: "Ad Set Performance Report",
//         taskType: "FACEBOOK_FAD",
//         params: {
//             templateName: "Ad Set Performance Report",
//             startDate: START_DATE, endDate: END_DATE,
//             accountsToProcess: ACCOUNTS,
//             selectedFields: [
//                 "id", "name", "campaign_id", "campaign_name", "account_id", "account_name", "status", "effective_status", "created_time", "daily_budget",
//                 "lifetime_budget", "budget_remaining", "spend", "impressions", "reach", "clicks", "ctr", "cpc", "cpm", "New Messaging Connections",
//                 "Cost per New Messaging", "New Messaging Connections (N)", "Cost per New Messaging (N)", "Leads", "Cost Leads", "Purchases", "Cost Purchases", "Purchase Value", "Purchase ROAS", "Website Purchases",
//                 "On-Facebook Purchases", "Hoàn tất đăng ký", "Chi phí / Hoàn tất đăng ký", "ThruPlay", "Chi phí / ThruPlay", "date_start", "date_stop"
//             ],
//         },
//     },

//     {
//         name: "Ad Performance Report",
//         taskType: "FACEBOOK_FAD",
//         params: {
//             templateName: "Ad Performance Report",
//             startDate: START_DATE, endDate: END_DATE,
//             accountsToProcess: ACCOUNTS,
//             selectedFields: [
//                 "id", "name", "adset_id", "adset_name", "campaign_id", "campaign_name", "account_id", "account_name", "created_time", "updated_time",
//                 "status", "effective_status", "spend", "impressions", "reach", "clicks", "ctr", "cpc", "cpm", "frequency",
//                 "Post comments", "Link clicks", "Cost per unique link click", "New Messaging Connections", "Cost per New Messaging", "New Messaging Connections (N)", "Cost per New Messaging (N)", "Leads", "Cost Leads", "Leads Conversion Value",
//                 "Landing page views", "Cost per landing page view", "Adds to cart", "Cost per add to cart", "Checkouts Initiated", "Cost per checkout initiated", "Purchases", "Cost Purchases", "Purchase Value", "Purchase ROAS",
//                 "Website Purchases", "On-Facebook Purchases", "Hoàn tất đăng ký", "Chi phí / Hoàn tất đăng ký", "ThruPlay", "Chi phí / ThruPlay", "date_start", "date_stop"
//             ],
//         },
//     },

//     {
//         name: "Account Daily Report",
//         taskType: "FACEBOOK_FAD",
//         params: {
//             templateName: "Account Daily Report",
//             startDate: START_DATE, endDate: END_DATE,
//             accountsToProcess: ACCOUNTS,
//             selectedFields: [
//                 "account_id", "account_name", "account_currency", "date_start", "date_stop", "spend", "impressions", "clicks", "cpc", "cpm",
//                 "ctr", "reach", "frequency", "Post comments", "Link clicks", "Cost per unique link click", "New Messaging Connections", "Cost per New Messaging", "New Messaging Connections (N)", "Cost per New Messaging (N)",
//                 "Leads", "Cost Leads", "Leads Conversion Value", "Landing page views", "Cost per landing page view", "Adds to cart", "Cost per add to cart", "Checkouts Initiated", "Cost per checkout initiated", "Purchases",
//                 "Cost Purchases", "Purchase Value", "Purchase ROAS", "Website Purchases", "On-Facebook Purchases", "Hoàn tất đăng ký", "Chi phí / Hoàn tất đăng ký", "ThruPlay", "Chi phí / ThruPlay"
//             ],
//         },
//     },

//     {
//         name: "Campaign Daily Report",
//         taskType: "FACEBOOK_FAD",
//         params: {
//             templateName: "Campaign Daily Report",
//             startDate: START_DATE, endDate: END_DATE,
//             accountsToProcess: ACCOUNTS,
//             selectedFields: [
//                 "campaign_id", "campaign_name", "account_id", "account_name", "date_start", "date_stop", "spend", "impressions", "reach", "clicks",
//                 "cpc", "cpm", "ctr", "frequency", "Post comments", "Link clicks", "Cost per unique link click", "New Messaging Connections", "Cost per New Messaging", "New Messaging Connections (N)",
//                 "Cost per New Messaging (N)", "Leads", "Cost Leads", "Leads Conversion Value", "Landing page views", "Cost per landing page view", "Adds to cart", "Cost per add to cart", "Checkouts Initiated", "Cost per checkout initiated",
//                 "Purchases", "Cost Purchases", "Purchase Value", "Purchase ROAS", "Website Purchases", "On-Facebook Purchases", "Hoàn tất đăng ký", "Chi phí / Hoàn tất đăng ký", "ThruPlay", "Chi phí / ThruPlay"
//             ],
//         },
//     },

//     {
//         name: "Ad Set Daily Report",
//         taskType: "FACEBOOK_FAD",
//         params: {
//             templateName: "Ad Set Daily Report",
//             startDate: START_DATE, endDate: END_DATE,
//             accountsToProcess: ACCOUNTS,
//             selectedFields: [
//                 "id", "name", "campaign_id", "campaign_name", "account_id", "account_name", "date_start", "date_stop", "status", "effective_status",
//                 "daily_budget", "lifetime_budget", "budget_remaining", "spend", "impressions", "reach", "clicks", "ctr", "cpc", "cpm",
//                 "frequency", "New Messaging Connections", "Cost per New Messaging", "New Messaging Connections (N)", "Cost per New Messaging (N)", "Leads", "Cost Leads", "Purchases", "Cost Purchases", "Purchase Value",
//                 "Purchase ROAS", "Website Purchases", "On-Facebook Purchases", "Hoàn tất đăng ký", "Chi phí / Hoàn tất đăng ký", "ThruPlay", "Chi phí / ThruPlay"
//             ],
//         },
//     },

//     {
//         name: "Ad Daily Report",
//         taskType: "FACEBOOK_FAD",
//         params: {
//             templateName: "Ad Daily Report",
//             startDate: START_DATE, endDate: END_DATE,
//             accountsToProcess: ACCOUNTS,
//             selectedFields: [
//                 "id", "name", "adset_id", "adset_name", "campaign_id", "campaign_name", "account_id", "account_name", "date_start", "date_stop",
//                 "status", "effective_status", "created_time", "spend", "impressions", "reach", "clicks", "ctr", "cpc", "cpm",
//                 "frequency", "Post comments", "Link clicks", "Cost per unique link click", "New Messaging Connections", "Cost per New Messaging", "New Messaging Connections (N)", "Cost per New Messaging (N)", "Leads", "Cost Leads",
//                 "Leads Conversion Value", "Landing page views", "Cost per landing page view", "Adds to cart", "Cost per add to cart", "Checkouts Initiated", "Cost per checkout initiated", "Purchases", "Cost Purchases", "Purchase Value",
//                 "Purchase ROAS", "Website Purchases", "On-Facebook Purchases", "Page Likes", "Cost Page Likes", "Hoàn tất đăng ký", "Chi phí / Hoàn tất đăng ký", "ThruPlay", "Chi phí / ThruPlay"
//             ],
//         },
//     },

//     {
//         name: "Ad Creative Report",
//         taskType: "FACEBOOK_FAD",
//         params: {
//             templateName: "Ad Creative Report",
//             startDate: START_DATE, endDate: END_DATE,
//             accountsToProcess: ACCOUNTS,
//             selectedFields: [
//                 "id", "name", "adset_id", "adset_name", "campaign_id", "campaign_name", "account_id", "account_name", "status", "effective_status",
//                 "creative_id", "actor_id", "page_name", "creative_title", "creative_body", "creative_thumbnail_url", "creative_thumbnail_raw_url", "creative_link", "spend", "impressions",
//                 "Leads", "Cost Leads", "reach", "clicks", "ctr", "cpc", "cpm", "New Messaging Connections", "Cost per New Messaging", "New Messaging Connections (N)",
//                 "Cost per New Messaging (N)", "Purchases", "Purchase Value", "Purchase ROAS", "Hoàn tất đăng ký", "Chi phí / Hoàn tất đăng ký", "ThruPlay", "Chi phí / ThruPlay", "date_start", "date_stop"
//             ],
//         },
//     },

//     {
//         name: "Ad Creative Daily Report",
//         taskType: "FACEBOOK_FAD",
//         params: {
//             templateName: "Ad Creative Daily Report",
//             startDate: START_DATE, endDate: END_DATE,
//             accountsToProcess: ACCOUNTS,
//             selectedFields: [
//                 "id", "name", "adset_id", "adset_name", "campaign_id", "campaign_name", "account_id", "account_name", "date_start", "date_stop",
//                 "status", "effective_status", "creative_id", "actor_id", "page_name", "creative_title", "creative_body", "creative_thumbnail_url", "creative_thumbnail_raw_url", "creative_link",
//                 "spend", "impressions", "reach", "clicks", "ctr", "cpc", "cpm", "frequency", "Post engagement", "Post reactions",
//                 "Post comments", "Link clicks", "New Messaging Connections", "Cost per New Messaging", "New Messaging Connections (N)", "Cost per New Messaging (N)", "Leads", "Cost Leads", "Purchases", "Cost Purchases",
//                 "Purchase Value", "Purchase ROAS", "Hoàn tất đăng ký", "Chi phí / Hoàn tất đăng ký", "ThruPlay", "Chi phí / ThruPlay", "Video Views (3s)", "Video Views (30s)", "Video Views (25%)", "Video Views (50%)",
//                 "Video Views (75%)", "Video Views (100%)", "Avg Time Watched", "Video Plays"
//             ],
//         },
//     },

//     {
//         name: "AGE & GENDER_DETAILED_REPORT",
//         taskType: "FACEBOOK_FAD",
//         params: {
//             templateName: "AGE & GENDER_DETAILED_REPORT",
//             startDate: START_DATE, endDate: END_DATE,
//             accountsToProcess: ACCOUNTS,
//             selectedFields: [
//                 "date_start", "date_stop", "account_id", "account_name", "campaign_name", "adset_name", "name", "id", "adset_bid_strategy", "adset_bid_amount",
//                 "age", "gender", "creative_id", "creative_name", "creative_thumbnail_url", "creative_link", "spend", "impressions", "reach", "clicks",
//                 "cpc", "cpm", "ctr", "inline_link_clicks", "outbound_clicks", "inline_link_click_ctr", "outbound_click_ctr", "Messaging conversations started", "New messaging contacts", "Cost per messaging conversation started",
//                 "Post engagements", "Post reactions", "Post comments", "Post saves", "Post shares", "Photo views", "Landing page views", "Cost per landing page view", "ThruPlay", "Chi phí / ThruPlay",
//                 "Video Views (25%)", "Video Views (50%)", "Video Views (75%)", "Video Views (95%)", "Video Views (100%)"
//             ],
//         },
//     },

//     {
//         name: "LOCATION_DETAILED_REPORT",
//         taskType: "FACEBOOK_FAD",
//         params: {
//             templateName: "LOCATION_DETAILED_REPORT",
//             startDate: START_DATE, endDate: END_DATE,
//             accountsToProcess: ACCOUNTS,
//             selectedFields: [
//                 "date_start", "date_stop", "account_id", "account_name", "campaign_name", "adset_name", "ad_name", "id", "adset_bid_strategy", "adset_bid_amount",
//                 "country", "region", "creative_id", "creative_name", "creative_thumbnail_url", "spend", "impressions", "reach", "clicks", "cpc",
//                 "cpm", "ctr", "frequency", "inline_link_clicks", "outbound_clicks", "Messaging conversations started", "New messaging contacts", "Cost per messaging conversation started", "Post engagements", "Post reactions",
//                 "Post comments", "Post saves", "Post shares", "Landing page views", "Cost per landing page view", "Video Plays", "ThruPlays", "Photo views"
//             ],
//         },
//     },
// ];

// export const TEST_USER = {
//     username: "fb_v2_tester",
//     email: "fb_v2_tester@opendb.com",
//     password: "password123",
//     settings: {
//         "FACEBOOK_ACCESS_TOKEN": process.env.FACEBOOK_ACCESS_TOKEN || "mock-token",
//         "SAVED_LICENSE_KEY": "VALID-LICENSE",
//     },
// };

describe('Facebook V2 Module E2E Test Suite', () => {
    let token;
    let userId;

    beforeAll(async () => {
        initializeWorker();

        let user = await prisma.user.findUnique({ where: { email: TEST_USER.email } });
        if (!user) {
            user = await prisma.user.create({
                data: {
                    username: TEST_USER.username,
                    email: TEST_USER.email,
                    password: await authService.hashPassword(TEST_USER.password),
                    settings: TEST_USER.settings,
                },
            });
        } else {
            await prisma.user.update({
                where: { id: user.id },
                data: { settings: TEST_USER.settings },
            });
        }

        userId = user.id;
        token = authService.generateAccessToken(user);
    });

    afterAll(async () => {
        if (userId) {
            await prisma.taskLog.deleteMany({ where: { userId } });
            await prisma.taskMetric.deleteMany({ where: { userId } });
        }
        await taskQueue.close();
        if (taskWorker) await taskWorker.close();
        await prisma.$disconnect();
    }, 30000);

    test.each(FACEBOOK_V2_TEST_CASES)('Should process report: $name', async (testCase) => {
        logger.info(`\n🧪 Đang test template: ${testCase.name}`);

        // 1. Initiate task
        const initRes = await request(app)
            .post('/api/v1/task/initiate')
            .set('Authorization', `Bearer ${token}`)
            .send({
                taskType: testCase.taskType,
                description: `E2E Test V2: ${testCase.name}`,
                params: testCase.params,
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

        // 3. Poll Status (max 60s)
        let status = 'QUEUED';
        let attempts = 0;
        while (status !== 'COMPLETED' && status !== 'FAILED' && attempts < 30) {
            attempts++;
            await new Promise(r => setTimeout(r, 2000));

            const statusRes = await request(app)
                .get('/api/v1/task/get/status')
                .query({ taskId })
                .set('Authorization', `Bearer ${token}`);

            status = statusRes.body.status;
        }

        if (status === 'FAILED') console.error(`❌ Task Failed: ${testCase.name}`);
        expect(status).toBe('COMPLETED');
        logger.info(`✅ Test Passed: ${testCase.name}`);

    }, 120000);
});
