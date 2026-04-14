import prisma from './client.js';
import { chunkArray } from '../utils/array_utils.js';
import { taskSignal } from '../utils/taskSignal.js';
import { randomUUID } from 'crypto'; // Native Node.js

// --- TYPE_CONFIG và KEY_MAP ---
const DB_BATCH_SIZE_ROWS = 500;
const TYPE_CONFIG = {
  TEXT: new Set([
    "advertiser_id", "campaign_id", "store_id", "item_group_id", "item_id",
    "tt_user_id", "video_id", "id", "adset_id", "account_id", "name",
    "objective", "account_name", "status", "effective_status", "buying_type",
    "bid_strategy", "age", "gender", "publisher_platform", "platform_position",
    "region", "adset_name", "account_currency", "creative_id", "actor_id",
    "page_name", "creative_title", "creative_body", "creative_thumbnail_url",
    "creative_thumbnail_raw_url", "creative_link", "bm_id", "bm_name",
    "bm_verification_status", "bm_profile_picture_uri", "account_type",
    "account_status_text", "currency", "timezone_name", "current_payment_method",
    "eventType", "dateTimeInTimezone", "transactionId", "action", "type",
    "billingHubLink", "downloadInvoiceLink", "platform", "user_id", "order_id", "system_id", "shop_id",

    // TikTok Shop TEXT fields
    "shop_name", "order_status", "order_type", "buyer_uid", "buyer_name", "item_cancel_reason", "cancel reason",
    "payment_method", "fulfillment_type", "delivery_type", "delivery_option",
    "shipping_provider", "tracking_number", "warehouse_id", "recipient_name", "recipient_phone",
    "recipient_district", "recipient_city", "recipient_zipcode", "product_names", "sku_names",
    "quantities", "package_id", "settlement_id", "payment_id", "bank_account_masked", "bank_name",
    "product_name", "sku_id", "sku_name", "statement_id", "transaction_id", "transaction_type",
    "product_id", "sku_ids", "gmv_currency", "item_summary", "seller_sku", "item_status",
    "status", "package_status", "full_address", "postal_code", "region_state", "city_town",
    "district", "transaction_types_found", "content_type", "content_id", "commission_model",
    "tier_setting", "creator_username", "campaign_id", "open_collab_id", "target_collab_id",

    // Google Ads TEXT fields
    "adgroup_name", "campaign_name", "campaign_status", "device", "ad_network_type",
    "click_type", "currency_code", "age_range", "keyword", "match_type", "keyword_status", "location_id",
    "location_name", "location_type", "location_status", "search_term", "product_item_id", "product_title",
    "product_brand", "product_type_l1", "asset_id", "asset_performance", "asset_type", "asset_text", "image_url", "ad_name", "ad_status", "adgroup_status",

    // Pancake TEXT fields
    "pageId", "conversationId", "psid", "threadKey", "pageUid", "snippet", "unread", "is_read",
    "tags", "has_phone", "is_banned", "lastMessageText", "lastMessageSender", "customerIds",
    "customerNames", "customerFbIds", "recentPhoneNumbers", "ad_clicks", "assigneeNames",
    "assigneeIds", "recentSeenUsers", "adId", "adsetId",
    "pageCustomerId", "customerId", "customerName", "phoneNumbers", "livesIn", "canInbox",
    "threadId", "conversationLink", "latestNote", "noteCreator", "orderIdInNote",
    "userName", "userFbId", "hour",
    "tagId", "tagName", "tagColor", "postId", "postType", "fromId", "fromName", "tagText", "tagLightenColor"
  ]),
  FLOAT: new Set([
    "purchaseROAS", "frequency", "ctr", "spend", "cpc", "cpm", "average_video_play", "total_amount", "total_after_sub_discount",
    "cost_per_conversion", "total_onsite_shopping_value", "cost", "total_discount", "amount_to_collect", "cod_amount",
    "cost_per_order", "gross_revenue", "net_cost", "roas_bid", "carrier_cod_amount", "tax_amount", "surcharge_amount",
    "surcharge_cost", "shipping_fee_customer", "shipping_fee_carrier", "marketplace_fee", "payment_cash", "payment_transfer",
    "payment_card", "payment_momo", "payment_vnpay", "payment_qrpay", "payment_kredivo", "payment_fundiin", "payment_prepaid",
    "payment_points", "exchange_value", "item_quantity", "item_retail_price", "item_cost_price", "item_discount", "item_price_final",
    "item_total_amount", "item_weight", "avgTimeWatched",
    "target_roi_budget", "max_delivery_budget", "daily_budget", "ad_video_view_rate_2s", "ad_video_view_rate_6s", "ad_video_view_rate_p100",
    "budget_remaining", "lifetime_budget", "roi", "tax_and_fee", "ad_video_view_rate_p25", "ad_video_view_rate_p50", "ad_video_view_rate_p75",
    "post_video_avg_time_watched", "post_video_view_time", "page_video_view_time", "product_click_rate",
    "engagement_rate", "conversion_rate", "onsite_shopping_roas", "cost_per_onsite_shopping",
    "taxAndFeePercent", "costPerNewMessaging", "costLeads", "purchaseValue", "costPurchases", "amount_spent", "balance", "ad_conversion_rate",
    "costPerCompletedRegistration", "costPerThruPlay",
    "costPerUniqueLinkClick", "leadsConversionValue", "costPerLandingPageView", "costPerAddToCart", "costPerCheckoutInitiated", "costPageLikes", "costPageFollows",

    // TikTok Shop FLOAT fields
    "sub_total", "order_original_price", "shipping_fee", "original_shipping_fee",
    "insurance_fee", "seller_discount", "platform_discount", "shipping_seller_discount",
    "shipping_platform_discount", "settlement_amount", "revenue_amount", "fee_amount", "adjustment_amount",
    "net_sales_amount", "shipping_cost_amount", "fee_tax_amount", "affiliate_commission", "platform_commission",
    "sfp_service_fee", "transaction_fee", "vat_amount", "refund_subtotal_before_discount",
    "actual_shipping_fee", "customer_paid_shipping", "return_shipping_fee", "shipping_fee_discount",
    "platform_shipping_discount", "seller_shipping_discount", "payment_amount", "net_price_amount",
    "sku_list_price", "sku_sale_price", "subtotal_deduction_seller", "subtotal_deduction_platform",
    "voucher_deduction_seller", "voucher_deduction_platform", "subtotal_tax_amount",
    "shipping_platform_voucher_discount", "affiliate_ads_commission", "affiliate_commission_before_pit",
    "affiliate_commission_deposit", "affiliate_commission_release", "affiliate_partner_commission",
    "bonus_cashback_fee", "cofunded_creator_bonus", "cofunded_promotion_fee", "credit_card_handling_fee",
    "dt_handling_fee", "dynamic_commission", "epr_pob_fee", "external_affiliate_fee", "fee_per_item_sold",
    "flash_sales_fee", "installation_service_fee", "live_specials_fee", "mall_service_fee",
    "pre_order_fee", "referral_fee", "refund_admin_fee", "seller_paylater_fee", "shipping_guarantee_fee",
    "tap_shop_ads_commission", "tsp_commission", "vn_fix_infrastructure_fee", "voucher_xtra_fee",
    "anti_dumping_duty", "customs_clearance", "customs_duty", "excise_tax", "income_tax", "mfn_levy",
    "special_countervailing_duty", "vat", "vcs_charge", "wht", "refund_admin_fee_return",
    "reverse_seller_paylater_fee", "reverse_shipping_fee", "cod_settlement", "customer_payment",
    "reverse_customer_payment", "customer_paid_shipping_fee", "reverse_actual_shipping_fee",
    "reverse_customer_paid_shipping_fee", "gmv_amount", "refund_amount", "avg_order_value",
    "click_through_rate", "gmv_live", "ctr_live", "gmv_video", "ctr_video", "gmv_shopping_center",
    "ctr_shopping_center", "product_tax", "shipping_tax", "small_order_fee", "retail_delivery_fee",
    "total_amount", "item_sale_price", "item_original_price", "item_platform_disc", "item_seller_disc",
    "product_original_price", "subtotal_before_disc", "refund_subtotal_before_disc", "seller_discount_refund",
    "cod_service_fee", "refund_cod_service_fee", "replacement_shipping_fee", "exchange_shipping_fee",
    "signature_confirmation_fee", "shipping_insurance_fee", "return_shipping_label_fee", "seller_self_shipping_fee",
    "return_shipping_paid_by_buyer", "failed_delivery_subsidy", "free_shipping_fee", "free_return_subsidy",
    "affiliate_com_before_pit", "affiliate_partner_com", "affiliate_ads_com", "affiliate_com_deposit",
    "affiliate_com_release", "tap_shop_ads_com", "campaign_resource_fee", "import_vat", "sst_amount",
    "gst_amount", "iva_amount", "isr_amount", "local_vat", "pit_amount", "refund_seller_discount",
    "platform_shipping_disc", "seller_shipping_disc", "commission_adjustment", "wht_amount",
    "seller_discount_subtotal", "platform_discount_subtotal", "tax_rate", "cod_fee", "cod_fee_net_amount",
    "gift_original_price", "gift_net_price", "revenue_settled", "shipping_fee_deduction", "other_fees",
    "price_amount", "commission_rate", "shop_ads_rate", "est_commission_base", "est_paid_shop_ads_com",
    "est_paid_commission", "est_creator_bonus", "actual_commission_base", "actual_paid_shop_ads_com", "costPerMessagingConversationStarted",
    "actual_paid_commission", "actual_creator_bonus", "adset_bid_amount", "inline_link_click_ctr", "inlineLinkClickCtr", "outboundClickCtr",

    // Pancake FLOAT fields
    "budgetRemaining", "dailyBudget", "avgResponseTime",

    // Google Ads FLOAT fields
    "search_impression_share", "search_top_impression_share", "search_absolute_top_impression_share",
    "search_budget_lost_impression_share", "search_rank_lost_impression_share", "top_impression_percentage",
    "absolute_top_impression_percentage", "conversions", "conversions_rate", "all_conversions", "all_conversions_rate",
    "conversions_value", "view_through_conversions", "average_cpc", "all_conversions_value", "budget", "value_per_conversion"
  ]),
  DECIMAL: new Set(["value", "totalValue", "tax"]),
  INTEGER: new Set([
    "reach", "impressions", "clicks", "conversion", "video_play_actions", "video_watched_2s", "video_watched_6s", "video_views_p25",
    "orders", "product_impressions", "product_clicks", "video_views_p50", "video_views_p75", "video_views_p100",
    "page_daily_follows_unique", "page_daily_unfollows_unique", "page_post_engagements",
    "page_fan_adds", "page_fan_removes", "page_views_total", "page_impressions",
    "page_impressions_paid", "page_impressions_unique", "page_impressions_paid_unique",
    "post_impressions", "post_impressions_unique", "post_clicks", "post_impressions_paid",
    "post_impressions_paid_unique", "post_impressions_organic", "post_impressions_organic_unique",
    "post_impressions_fan", "post_impressions_fan_unique", "post_reactions_like_total",
    "post_reactions_love_total", "post_reactions_wow_total", "post_reactions_haha_total",
    "post_reactions_sorry_total", "post_reactions_anger_total", "post_video_views",
    "post_video_followers", "post_video_social_actions", "page_video_views",
    "page_video_views_paid", "page_video_views_organic", "page_video_views_unique",
    "page_video_complete_views_30s", "page_video_complete_views_30s_unique",
    "followers_total", "follows_new", "unfollows", "net_follows", "impressions_total", "order_total_quantity",
    "reach_total", "impressions_paid", "reach_paid", "page_views", "post_reach", "messagingConversationsStarted", "newMessagingContacts",
    "engagements", "cta_clicks", "video_views", "post_video_views_unique", "profile_visits", "likes", "comments", "shares", "follows", "live_views",
    "newMessagingConnections", "leads", "websitePurchases", "onFacebookPurchases", "purchases", "purchase", "onsite_shopping", "status_code", "is_received_at_shop", "order_item_count", "row_idx",
    "completedRegistration", "thruPlay", "messagingFirstReply", "costPerMessagingFirstReply", "inlineLinkClicks", "postSaves", "postShares", "photoViews", "postEngagements",
    "postComments", "linkClicks", "landingPageViews", "addsToCart", "checkoutsInitiated", "pageLikes", "pageFollows", "postReactions", "postEngagement", "inline_link_clicks",
    "videoViews3s", "videoViews30s", "videoViewsP25", "videoViewsP50", "videoViewsP75", "videoViewsP95", "videoViewsP100", "videoThruPlay", "videoPlays",
    // TikTok Shop INTEGER fields
    "total_items", "quantity", "sku_orders", "units_sold", "buyers",
    "cancellations_and_returns", "product_page_views", "avg_product_page_visitors",
    "avg_page_visitors", "units_sold_live", "impressions_live",
    "page_views_live", "units_sold_video", "impressions_video", "page_views_video",
    "units_sold_shopping_center", "impressions_shopping_center", "page_views_shopping_center",
    "cancellations_returns", "refunded_quantity", "returned_quantity",

    // Google Ads INTEGER fields
    "quality_score",

    // Pancake INTEGER fields
    "inboxCount", "commentCount", "uniqueInboxCount", "uniqueCommentCount", "phoneNumberCount", "privateReplyCount",
    "newInboxCount", "pageInboxCount", "customerInboxCount", "inboxInteractiveCount", "pageCommentCount", "customerCommentCount",
    "newCustomerCount", "uniquePhoneNumberCount", "websiteUniqueReferral", "websiteGuestReferral",
    "inbox", "comment", "total", "newCustomer", "newCustomerFromInbox", "newCustomerReplied", "customerEngagementNewInbox",
    "count", "likeCount", "loveCount", "hahaCount", "wowCount", "sadCount", "angryCount", "careCount"
  ]),
  DATE: new Set([
    "start_time", "stop_time", "created_time", "updated_time", "date_start", "schedule_start_time", "schedule_end_time", "seller_assigned_at",
    "date_stop", "bm_created_time", "fetchTimestamp", "date", "stat_time_day", "start_date", "end_date", "created_at", "updated_at", "care_assigned_at", "sent_to_carrier_at",

    // TikTok Shop DATE fields
    "paid_time", "rts_time", "shipped_time", "delivered_time", "completed_time",
    "cancelled_time", "updated_time", "rts_sla_time", "tts_sla_time", "delivery_sla_time",
    "cancel_sla_time", "auto_cancel_time", "statement_time", "order_create_time", "order_update_time",
    "transaction_time", "create_time", "delivery_time", "inserted_at_vn", "inserted_at",

    // Pancake DATE fields
    "lastMessageTime"
  ]),
  JSON: new Set([
    "post_activity_by_action_type", "page_fans_country", "page_fans_city",
    "page_fan_adds_by_paid_non_paid_unique", "post_video_retention_graph",
    "post_video_likes_by_reaction_type", "post_reactions_by_type_total"
  ]),
  BOOLEAN: new Set([
    "is_primary_row", "is_locked", "is_received_at_shop", "is_customer_paying_shipping", "is_free_shipping",
    "is_bonus_item", "is_wholesale_item", "is_livestream", "is_live_shopping", "is_social_commerce", "is_exchange_order",
    "is_cod"
  ])
};

const KEY_MAP = {

  "Video Plays": "videoPlays",
  "Video Views (3s)": "videoViews3s",
  "Video Views (30s)": "videoViews30s",
  "Video Views (25%)": "videoViewsP25",
  "Video Views (50%)": "videoViewsP50",
  "Video Views (75%)": "videoViewsP75",
  "Video Views (95%)": "videoViewsP95",
  "Video Views (100%)": "videoViewsP100",
  "Video ThruPlay": "videoThruPlay",
  "Avg Time Watched": "avgTimeWatched",

  "New Messaging Connections (N)": "messagingFirstReply",
  "Cost per New Messaging (N)": "costPerMessagingFirstReply",
  "New Messaging Connections": "newMessagingConnections",
  "Cost per New Messaging": "costPerNewMessaging",
  "Leads": "leads",
  "Cost Leads": "costLeads",
  "Purchases": "purchases",
  "Cost Purchases": "costPurchases",
  "Purchase Value": "purchaseValue",
  "Purchase ROAS": "purchaseROAS",
  "Website Purchases": "websitePurchases",
  "On-Facebook Purchases": "onFacebookPurchases",
  "Account ID": "accountId",
  "Account Name": "accountName",
  "Event Type": "eventType",
  "Date Time In Timezone": "dateTimeInTimezone",
  "Fetch Timestamp": "fetchTimestamp",
  "Currency": "currency",
  "Value": "value",
  "Transaction ID": "transactionId",
  "Action": "action",
  "Type": "type",
  "Tax & Fee %": "taxAndFeePercent",
  "Total Value": "totalValue",
  "Billing Hub Link": "billingHubLink",
  "Download Invoice Link": "downloadInvoiceLink",
  "Hoàn tất đăng ký": "completedRegistration",
  "Chi phí / Hoàn tất đăng ký": "costPerCompletedRegistration",
  "ThruPlay": "thruPlay",
  "Chi phí / ThruPlay": "costPerThruPlay",
  "Post engagement": "postEngagement",
  "Post reactions": "postReactions",
  "Post comments": "postComments",
  "Link clicks": "linkClicks",
  "Cost per unique link click": "costPerUniqueLinkClick",
  "Leads Conversion Value": "leadsConversionValue",
  "Landing page views": "landingPageViews",
  "Cost per landing page view": "costPerLandingPageView",
  "Adds to cart": "addsToCart",
  "Cost per add to cart": "costPerAddToCart",
  "Checkouts Initiated": "checkoutsInitiated",
  "Cost per checkout initiated": "costPerCheckoutInitiated",
  "Page Likes": "pageLikes",
  "Cost Page Likes": "costPageLikes",
  "Page Follows": "pageFollows",
  "Cost Page Follows": "costPageFollows",

  "cost_per_unique_inline_link_click": "costPerUniqueLinkClick",
  "inline_link_clicks": "inlineLinkClicks",
  "inline_link_click_ctr": "inlineLinkClickCtr",
  "outbound_clicks": "outboundClicks",
  "outbound_click_ctr": "outboundClickCtr",
  "Post Saves": "postSaves",
  "Post Shares": "postShares",
  "Photo Views": "photoViews",
  "Messaging conversations started": "messagingConversationsStarted",
  "Cost per messaging conversation started": "costPerMessagingConversationStarted",
  "New messaging contacts": "newMessagingContacts",
  "Post saves": "postSaves",
  "Post shares": "postShares",
  "Photo views": "photoViews",
  "Post engagements": "postEngagements",

  // --- Pancake ---
  "Page ID": "pageId",
  "Page Name": "page_name",
  "Conversation ID": "conversationId",
  "PSID": "psid",
  "Thread Key": "threadKey",
  "Page UID": "pageUid",
  "Snippet": "snippet",
  "Unread": "unread",
  "Is Read": "is_read",
  "Tags": "tags",
  "Has Phone": "has_phone",
  "Is Banned": "is_banned",
  "Last Message Text": "lastMessageText",
  "Last Message Sender": "lastMessageSender",
  "Last Message Time": "lastMessageTime",
  "Customer IDs": "customerIds",
  "Customer Names": "customerNames",
  "Customer FB IDs": "customerFbIds",
  "Customer FB ID": "customerFbId",
  "Recent Phone Numbers": "recentPhoneNumbers",
  "Ad ID": "adId",
  "Adset ID": "adsetId",
  "Budget Remaining": "budgetRemaining",
  "Daily Budget": "dailyBudget",
  "Ad Clicks": "ad_clicks",
  "Assignee Names": "assigneeNames",
  "Assignee IDs": "assigneeIds",
  "Recent Seen Users": "recentSeenUsers",
  "Inserted At": "inserted_at",
  "Updated At": "updated_at",
  "Page Customer ID": "pageCustomerId",
  "Customer ID": "customerId",
  "Customer Name": "customerName",
  "Phone Numbers": "phoneNumbers",
  "Lives In": "livesIn",
  "Can Inbox": "canInbox",
  "Thread ID": "threadId",
  "Conversation Link": "conversationLink",
  "Latest Note": "latestNote",
  "Note Creator": "noteCreator",
  "Order ID in Note": "orderIdInNote",
  "Status": "status",
  "Gender": "gender",
  "Birthday": "birthday",
  "User Name": "userName",
  "User FB ID": "userFbId",
  "Inbox Count": "inboxCount",
  "Comment Count": "commentCount",
  "Unique Inbox Count": "uniqueInboxCount",
  "Unique Comment Count": "uniqueCommentCount",
  "Phone Number Count": "phoneNumberCount",
  "Private Reply Count": "privateReplyCount",
  "Avg Response Time (ms)": "avgResponseTime",
  "Hour": "hour",
  "New Inbox Count": "newInboxCount",
  "Page Inbox Count": "pageInboxCount",
  "Customer Inbox Count": "customerInboxCount",
  "Inbox Interactive Count": "inboxInteractiveCount",
  "Page Comment Count": "pageCommentCount",
  "Customer Comment Count": "customerCommentCount",
  "New Customer Count": "newCustomerCount",
  "Unique Phone Number Count": "uniquePhoneNumberCount",
  "Website Unique Referral": "websiteUniqueReferral",
  "Website Guest Referral": "websiteGuestReferral",
  "Tag ID": "tagId",
  "Tag Name": "tagName",
  "Tag Color": "tagColor",
  "Count": "count",
  "Post ID": "postId",
  "Post Type": "postType",
  "Message": "message",
  "From ID": "fromId",
  "From Name": "fromName",
  "Like Count": "likeCount",
  "Love Count": "loveCount",
  "Haha Count": "hahaCount",
  "Wow Count": "wowCount",
  "Sad Count": "sadCount",
  "Angry Count": "angryCount",
  "Care Count": "careCount",
  "Tag Text": "tagText",
  "Tag Lighten Color": "tagLightenColor",
  "Inbox": "inbox",
  "Comment": "comment",
  "Total": "total",
  "New Customer": "newCustomer",
  "New Customer From Inbox": "newCustomerFromInbox",
  "New Customer Replied": "newCustomerReplied",
  "Customer Engagement New Inbox": "customerEngagementNewInbox",
  "Ad Name": "adName",
  "Reach": "reach",
  "Impressions": "impressions",
  "Spend": "spend",
  "Page Name": "page_name"
};

const TEMPLATE_MAP = {
  // --- FAD ---
  "Campaign Overview Report": {
    tableName: "fad_campaign_overview_report",
    conflictTarget: ["account_id", "date_start", "date_stop", "id"], // Columns to delete old rows, ensure data is not duplicated
    filter_spend: true, // Specify if this template need to be filtered when spend is null
    insightDateKey: ["date_start", "date_stop"],
    batchSize: 500
  },
  "Campaign Performance by Age": {
    tableName: "fad_campaign_performance_by_age",
    conflictTarget: ["account_id", "date_start", "date_stop", "campaign_id", "age"],
    filter_spend: true,
    insightDateKey: ["date_start", "date_stop"],
    batchSize: 500
  },
  "Campaign Performance by Gender": {
    tableName: "fad_campaign_performance_by_gender",
    conflictTarget: ["account_id", "date_start", "date_stop", "campaign_id", "gender"],
    filter_spend: true,
    insightDateKey: ["date_start", "date_stop"],
    batchSize: 500
  },
  "Campaign Performance by Platform": {
    tableName: "fad_campaign_performance_by_platform",
    conflictTarget: ["account_id", "date_start", "date_stop", "campaign_id", "publisher_platform", "platform_position"],
    filter_spend: true,
    insightDateKey: ["date_start", "date_stop"],
    batchSize: 500
  },
  "Campaign Performance by Region": {
    tableName: "fad_campaign_performance_by_region",
    conflictTarget: ["account_id", "date_start", "date_stop", "campaign_id", "region"],
    filter_spend: true,
    insightDateKey: ["date_start", "date_stop"],
    batchSize: 500
  },
  "Ad Set Performance Report": {
    tableName: "fad_ad_set_performance_report",
    conflictTarget: ["account_id", "date_start", "date_stop", "campaign_id", "id"],
    filter_spend: true,
    insightDateKey: ["date_start", "date_stop"],
    batchSize: 500
  },
  "Ad Performance Report": {
    tableName: "fad_ad_performance_report",
    conflictTarget: ["account_id", "date_start", "date_stop", "campaign_id", "adset_id", "id"],
    filter_spend: true,
    insightDateKey: ["date_start", "date_stop"],
    batchSize: 500
  },
  "Account Daily Report": {
    tableName: "fad_account_daily_report",
    conflictTarget: ["account_id", "date_start", "date_stop"],
    filter_spend: true,
    insightDateKey: ["date_start", "date_stop"],
    batchSize: 500
  },
  "Campaign Daily Report": {
    tableName: "fad_campaign_daily_report",
    conflictTarget: ["account_id", "date_start", "date_stop", "campaign_id"],
    filter_spend: true,
    insightDateKey: ["date_start", "date_stop"],
    batchSize: 500
  },
  "Ad Set Daily Report": {
    tableName: "fad_ad_set_daily_report",
    conflictTarget: ["account_id", "date_start", "date_stop", "campaign_id", "id"],
    filter_spend: true,
    insightDateKey: ["date_start", "date_stop"],
    batchSize: 500
  },
  "Ad Daily Report": {
    tableName: "fad_ad_daily_report",
    conflictTarget: ["account_id", "date_start", "date_stop", "campaign_id", "adset_id", "id"],
    filter_spend: true,
    insightDateKey: ["date_start", "date_stop"],
    batchSize: 500
  },
  "Ad Creative Report": {
    tableName: "fad_ad_creative_report",
    conflictTarget: ["account_id", "date_start", "date_stop", "campaign_id", "adset_id", "id"],
    filter_spend: true,
    insightDateKey: ["date_start", "date_stop"],
    batchSize: 500
  },
  "Campaign Performance by Hour (Audience Time)": {
    tableName: "fad_campaign_performance_by_hour",
    conflictTarget: ["account_id", "campaign_id", "date_start", "date_stop", "hour_of_day"],
    filter_spend: true,
    insightDateKey: ["date_start", "date_stop"],
    batchSize: 500
  },
  "Campaign Performance by AGE & GENDER": {
    tableName: "fad_campaign_perf_by_age_gender",
    conflictTarget: ["account_id", "campaign_id", "date_start", "date_stop", "age", "gender"],
    filter_spend: true,
    insightDateKey: ["date_start", "date_stop"],
    batchSize: 500
  },
  "Ad Creative Daily Report": {
    tableName: "fad_ad_creative_daily_report",
    conflictTarget: ["account_id", "campaign_id", "adset_id", "id", "date_start", "date_stop"],
    filter_spend: true,
    insightDateKey: ["date_start", "date_stop"],
    batchSize: 500
  },
  "AGE & GENDER_DETAILED_REPORT": {
    tableName: "fad_age_gender_detailed_report",
    conflictTarget: ["account_id", "campaign_id", "adset_id", "id", "date_start", "date_stop", "age", "gender"],
    filter_spend: true,
    insightDateKey: ["date_start", "date_stop"],
    batchSize: 500
  },
  "LOCATION_DETAILED_REPORT": {
    tableName: "fad_location_detailed_report",
    conflictTarget: ["account_id", "campaign_id", "adset_id", "id", "date_start", "date_stop", "country", "region"],
    filter_spend: true,
    insightDateKey: ["date_start", "date_stop"],
    batchSize: 500
  },
  "BM & Ad Accounts": {
    tableName: "fad_bm_and_ad_accounts",
    conflictTarget: ["bm_id", "account_id"],
    batchSize: 1000
  },
  // FBT
  "FB Billing Data": {
    tableName: "fbt_fb_billing_data",
    conflictTarget: ["accountId", "transactionId"],
    batchSize: 1000
  },

  // TTA
  "Campaign Performance": {
    tableName: "tta_campaign_performance",
    conflictTarget: ["advertiser_id", "campaign_id", "objective_type", "start_date", "end_date", "stat_time_day"],
    insightDateKey: ["start_date", "end_date"],
    filter_spend: true,
    batchSize: 1000
  },

  "AdGroup Performance": {
    tableName: "tta_adgroup_performance",
    conflictTarget: ["advertiser_id", "adgroup_id", "start_date", "end_date", "stat_time_day"],
    insightDateKey: ["start_date", "end_date"],
    filter_spend: true,
    batchSize: 1000
  },

  "Ad Performance": {
    tableName: "tta_ad_performance",
    conflictTarget: ["advertiser_id", "campaign_name", "adgroup_name", "ad_id", "start_date", "end_date", "stat_time_day"],
    insightDateKey: ["start_date", "end_date"],
    filter_spend: true,
    batchSize: 500
  },

  "Creative Performance (Video/Image)": {
    tableName: "tta_creative_performance",
    conflictTarget: ["advertiser_id", "campaign_id", "adgroup_id", "ad_id", "start_date", "end_date"],
    insightDateKey: ["start_date", "end_date"],
    filter_spend: true,
    batchSize: 1000
  },

  "Audience Report: Region by Campaign": {
    tableName: "tta_audience_region_report",
    filterNullMetrics: ["province_id"],
    conflictTarget: ["start_date", "end_date", "advertiser_id", "campaign_id", "province_id"],
    insightDateKey: ["start_date", "end_date"],
    filter_spend: true,
    batchSize: 1000
  },

  "Audience Report: Country by Campaign": {
    tableName: "tta_audience_country_report",
    conflictTarget: ["stat_time_day", "advertiser_id", "campaign_id", "start_date", "end_date", "country_code"],
    insightDateKey: ["start_date", "end_date"],
    filter_spend: true,
    batchSize: 1000
  },

  "Audience Report: Age by Campaign": {
    tableName: "tta_audience_age_report",
    conflictTarget: ["stat_time_day", "advertiser_id", "campaign_id", "start_date", "end_date", "age"],
    insightDateKey: ["start_date", "end_date"],
    filter_spend: true,
    batchSize: 1000
  },

  "Audience Report: Gender by Campaign": {
    tableName: "tta_audience_gender_report",
    conflictTarget: ["stat_time_day", "advertiser_id", "campaign_id", "start_date", "end_date", "gender"],
    insightDateKey: ["start_date", "end_date"],
    filter_spend: true,
    batchSize: 1000
  },

  "Audience Report: Age & Gender by Campaign": {
    tableName: "tta_audience_age_gender_report",
    conflictTarget: ["stat_time_day", "campaign_id", "gender", "age", "start_date", "end_date", "advertiser_id"],
    insightDateKey: ["start_date", "end_date"],
    filter_spend: true,
    batchSize: 1000
  },

  "Placement Report by Campaign": {
    tableName: "tta_placement_report",
    conflictTarget: ["advertiser_id", "campaign_id", "start_date", "end_date", "placement"],
    insightDateKey: ["start_date", "end_date"],
    filter_spend: true,
    batchSize: 1000
  },

  "Platform Report by Campaign": {
    tableName: "tta_platform_report",
    conflictTarget: ["advertiser_id", "campaign_id", "start_date", "end_date", "platform"],
    insightDateKey: ["start_date", "end_date"],
    filter_spend: true,
    batchSize: 1000
  },

  "GMV Campaign / Product Detail": {
    tableName: "gmv_product_detail_report",
    conflictTarget: ["advertiser_id", "store_id", "campaign_id", "start_date", "end_date", "stat_time_day", "item_group_id"],
    insightDateKey: ["start_date", "end_date"],
    filter_spend: false, // Trong logic của GMV detail đã có sẵn lọc cost để tối ưu xử lý
    batchSize: 500
  },

  "GMV Campaign / Creative Detail": {
    tableName: "gmv_creative_detail_report",
    conflictTarget: ["advertiser_id", "store_id", "campaign_id", "start_date", "end_date", "item_group_id", "item_id", "stat_time_day"],
    insightDateKey: ["start_date", "end_date"],
    filter_spend: false, // Trong logic của GMV detail đã có sẵn lọc cost để tối ưu xử lý
    batchSize: 500
  },

  "GMV Product Campaign Performance": {
    tableName: "gmv_product_campaign_performance",
    conflictTarget: ["advertiser_id", "store_id", "campaign_id", "start_date", "end_date", "stat_time_day"],
    insightDateKey: ["start_date", "end_date"],
    filter_spend: false,
    batchSize: 500
  },

  "GMV All Campaign Performance": {
    tableName: "gmv_all_campaign_performance",
    conflictTarget: ["advertiser_id", "store_id", "campaign_id", "start_date", "end_date", "stat_time_day"],
    insightDateKey: ["start_date", "end_date"],
    filter_spend: false,
    batchSize: 500
  },

  "GMV Live Campaign Performance": {
    tableName: "gmv_live_campaign_performance",
    conflictTarget: ["advertiser_id", "store_id", "campaign_id", "start_date", "end_date", "stat_time_day"],
    insightDateKey: ["start_date", "end_date"],
    filter_spend: false,
    batchSize: 1000
  },

  "Báo cáo đơn hàng chi tiết (Full Data)": {
    tableName: "pos_basic_report",
    conflictTarget: ["order_id", "item_id"],
    insightDateKey: [],
    filter_spend: false,
    batchSize: 200
  },


  "Báo cáo Đơn hàng (Đầy đủ - Có cờ lọc)": {
    tableName: "tts_order_full_report",
    conflictTarget: ["order_id", "row_idx"],
    insightDateKey: [],
    filter_spend: false,
    batchSize: 200
  },

  "Báo cáo Đơn hàng (Tổng hợp 1 dòng/đơn)": {
    tableName: "tts_order_report",
    conflictTarget: ["order_id"],
    insightDateKey: [],
    filter_spend: false,
    batchSize: 200
  },

  "Báo cáo Đơn hàng (Chi tiết 1 dòng/SP)": {
    tableName: "tts_order_item_report",
    conflictTarget: ["order_id", "row_idx"],
    insightDateKey: [],
    filter_spend: false,
    batchSize: 200
  },

  "Báo cáo Quyết toán (Settlements)": {
    tableName: "tts_finance_settlement",
    conflictTarget: ["settlement_id"],
    insightDateKey: [],
    filter_spend: false,
    batchSize: 1000
  },

  "Báo cáo Giao dịch theo Kỳ Quyết toán (Transaction by Statement)": {
    tableName: "tts_transaction_by_statement",
    conflictTarget: ["statement_id", "transaction_id", "order_id"],
    insightDateKey: [],
    filter_spend: false,
    batchSize: 1000
  },

  "Báo cáo Giao dịch theo Đơn hàng (Transaction by Order)": {
    tableName: "tts_transaction_by_order",
    conflictTarget: ["order_id", "sku_id", "statement_id"],
    insightDateKey: [],
    filter_spend: false,
    batchSize: 1000
  },

  "Báo cáo Chi tiết Tài chính (Price Detail By Order ID)": {
    tableName: "tts_price_detail",
    conflictTarget: ["order_id"],
    insightDateKey: [],
    filter_spend: false,
    batchSize: 1000
  },

  "Báo cáo Giao dịch (Tổng hợp theo Đơn - Chạy nhanh)": {
    tableName: "tts_transaction_aggregate",
    conflictTarget: ["order_id"],
    insightDateKey: [],
    filter_spend: false,
    batchSize: 1000
  },

  "Báo cáo Hiệu suất Shop (Shop Performance)": {
    tableName: "tts_shop_performance",
    conflictTarget: ["shop_name", "start_date", "end_date"],
    insightDateKey: ["start_date", "end_date"],
    filter_spend: false,
    batchSize: 1000
  },

  "Báo cáo Chi tiết Sản phẩm (Product Performance Detail)": {
    tableName: "tts_product_performance",
    conflictTarget: ["product_id", "sku_id", "start_date", "end_date"],
    insightDateKey: ["start_date", "end_date"],
    filter_spend: false,
    batchSize: 1000
  },

  "Báo cáo Đơn hàng Affiliate (Affiliate Order Detail)": {
    tableName: "tts_affiliate_order",
    conflictTarget: ["order_id", "sku_id", "content_id"],
    insightDateKey: [],
    filter_spend: false,
    batchSize: 1000
  },

  // ===============================================
  // (GGA) Google Ads Templates
  // ===============================================

  "Campaign Performance Report": {
    tableName: "gga_campaign_performance_report",
    conflictTarget: ["account_id", "campaign_id", "date", "device", "ad_network_type"],
    insightDateKey: ["date"],
    filter_spend: false,
    batchSize: 1000
  },
  "Campaign Click Type Report": {
    tableName: "gga_campaign_click_type_report",
    conflictTarget: ["account_id", "campaign_id", "date", "device", "ad_network_type", "click_type"],
    insightDateKey: ["date"],
    filter_spend: false,
    batchSize: 1000
  },
  "Campaign View-Through Report": {
    tableName: "gga_campaign_view_through_report",
    conflictTarget: ["account_id", "campaign_id", "date", "device", "ad_network_type"],
    insightDateKey: ["date"],
    filter_spend: false,
    batchSize: 1000
  },
  "Campaign Conversion Rate": {
    tableName: "gga_campaign_conversion_rate",
    conflictTarget: ["account_id", "campaign_id", "date", "device"],
    insightDateKey: ["date"],
    filter_spend: false,
    batchSize: 1000
  },
  "Ad Group Performance Report": {
    tableName: "gga_ad_group_performance_report",
    conflictTarget: ["account_id", "campaign_id", "adgroup_id", "date", "device", "ad_network_type"],
    insightDateKey: ["date"],
    filter_spend: false,
    batchSize: 1000
  },
  "Google Ad Performance Report": {
    tableName: "gga_ad_performance_report",
    conflictTarget: ["account_id", "campaign_id", "adgroup_id", "ad_id", "date", "device", "ad_network_type"],
    insightDateKey: ["date"],
    filter_spend: false,
    batchSize: 500
  },
  "Age Report": {
    tableName: "gga_age_report",
    conflictTarget: ["account_id", "campaign_id", "adgroup_id", "date", "device", "age_range"],
    insightDateKey: ["date"],
    filter_spend: false,
    batchSize: 1000
  },
  "Gender Report": {
    tableName: "gga_gender_report",
    conflictTarget: ["account_id", "campaign_id", "adgroup_id", "date", "device", "gender"],
    insightDateKey: ["date"],
    filter_spend: false,
    batchSize: 1000
  },
  "Location Report": {
    tableName: "gga_location_report",
    conflictTarget: ["account_id", "campaign_id", "location_id", "date"],
    insightDateKey: ["date"],
    filter_spend: false,
    batchSize: 1000
  },
  "Keyword Performance": {
    tableName: "gga_keyword_performance_report",
    conflictTarget: ["account_id", "campaign_id", "adgroup_id", "keyword", "date", "device", "match_type"],
    insightDateKey: ["date"],
    filter_spend: false,
    batchSize: 1000
  },
  "Search Term Report": {
    tableName: "gga_search_term_report",
    conflictTarget: ["account_id", "campaign_id", "adgroup_id", "search_term", "date", "device"],
    insightDateKey: ["date"],
    filter_spend: false,
    batchSize: 1000
  },
  "Ad Asset Report": {
    tableName: "gga_ad_asset_report",
    conflictTarget: ["account_id", "campaign_id", "adgroup_id", "ad_id", "asset_id", "date"],
    insightDateKey: ["date"],
    filter_spend: false,
    batchSize: 1000
  },
  "Shopping Product Report": {
    tableName: "gga_shopping_product_report",
    conflictTarget: ["account_id", "campaign_id", "adgroup_id", "product_item_id", "date", "product_title", "product_brand", "product_type_l1"],
    insightDateKey: ["date"],
    filter_spend: false,
    batchSize: 1000
  },
  "Campaign Impression Share": {
    tableName: "gga_campaign_impression_share",
    conflictTarget: ["account_id", "campaign_id", "date"],
    insightDateKey: ["date"],
    filter_spend: false,
    batchSize: 1000
  },
  "Ad Group Impression Share": {
    tableName: "gga_ad_group_impression_share",
    conflictTarget: ["account_id", "campaign_id", "adgroup_id", "date"],
    insightDateKey: ["date"],
    filter_spend: false,
    batchSize: 1000
  },

  // --- PAN ---
  "Hội thoại Đầy đủ (Conversations + Ads)": {
    tableName: "pan_conversations_full",
    conflictTarget: ["pageId", "conversationId"],
    batchSize: 500,
    ignore_filter_metrics: true
  },
  "Chiến dịch Quảng cáo": {
    tableName: "pan_ads_campaigns",
    conflictTarget: ["accountId", "adId"],
    batchSize: 500,
    ignore_filter_metrics: true
  },
  "Khách hàng": {
    tableName: "pan_customers",
    conflictTarget: ["pageId", "psid"],
    batchSize: 500,
    ignore_filter_metrics: true
  },
  "Thống kê Nhân viên": {
    tableName: "pan_stat_users",
    conflictTarget: ["pageId", "userFbId", "hour"],
    batchSize: 500,
    ignore_filter_metrics: true
  },
  "Hội thoại từ Quảng cáo": {
    tableName: "pan_conversations_ads",
    conflictTarget: ["pageId", "conversationId", "ad_clicks"],
    batchSize: 500,
    ignore_filter_metrics: true
  },
  "Thống kê Page": {
    tableName: "pan_stat_pages",
    conflictTarget: ["pageId", "hour"],
    batchSize: 500,
    ignore_filter_metrics: true
  },
  "Mẫu Quảng cáo": {
    tableName: "pan_ads",
    conflictTarget: ["pageId", "adName", "adId"],
    batchSize: 500,
    ignore_filter_metrics: true
  },
  "Tương tác Khách hàng": {
    tableName: "pan_engagements",
    conflictTarget: ["pageId", "hour"],
    batchSize: 500,
    ignore_filter_metrics: true
  },
  "Thống kê Tag": {
    tableName: "pan_stat_tags",
    conflictTarget: ["pageId", "tagId", "date"],
    batchSize: 500,
    ignore_filter_metrics: true
  },
  "Bài viết": {
    tableName: "pan_posts",
    conflictTarget: ["pageId", "postId"],
    batchSize: 500,
    ignore_filter_metrics: true
  },
  "Danh sách Tag": {
    tableName: "pan_tags",
    conflictTarget: ["pageId", "tagId"],
    batchSize: 500,
    ignore_filter_metrics: true
  }
};

/**
 * Hàm nội bộ: Chuyển đổi key và chuẩn hóa kiểu dữ liệu cho một dòng.
 */
function _transformAndSanitizeRow(rawRow, index, userId) {
  const sanitizedRow = { user_id: userId };
  for (const friendlyKey in rawRow) {
    if (Object.prototype.hasOwnProperty.call(rawRow, friendlyKey)) {
      let originalValue = rawRow[friendlyKey];
      let value = originalValue;
      const newKey = KEY_MAP[friendlyKey] || friendlyKey;

      if (value === -1 || value === "-1" || value == "") {
        value = null;
      }

      if (value === null || value === undefined) {
        if (TYPE_CONFIG.FLOAT.has(newKey) || TYPE_CONFIG.INTEGER.has(newKey) || TYPE_CONFIG.DECIMAL.has(newKey)) {
          value = 0;
        } else if (TYPE_CONFIG.BOOLEAN.has(newKey)) {
          if (newKey === "is_primary_row") { value = false; } // Đặc biệt cho trường POSCAKE
        }
        else if (TYPE_CONFIG.TEXT.has(newKey)) {
          value = "";
        }
        else value = null;
        sanitizedRow[newKey] = value;
        continue;
      }

      if (TYPE_CONFIG.FLOAT.has(newKey) || TYPE_CONFIG.INTEGER.has(newKey)) {
        let numericValue = Number(value);
        if (isNaN(numericValue)) {
          numericValue = 0;
        }
        value = TYPE_CONFIG.INTEGER.has(newKey) ? Math.round(numericValue) : numericValue;
      }
      else if (TYPE_CONFIG.DECIMAL.has(newKey)) {
        if (typeof value !== 'string') {
          value = String(value);
        }
      }
      else if (TYPE_CONFIG.DATE.has(newKey)) {
        try {
          let dateValue = value;
          // Nếu value là chuỗi dạng YYYY-MM-DD hoặc YYYY-MM-DD HH:mm:ss, đảm bảo nó được hiểu là UTC để tránh lệch múi giờ
          if (typeof value === 'string') {
            const cleanValue = value.trim();
            if (/^\d{4}-\d{2}-\d{2}(\s\d{2}:\d{2}:\d{2})?$/.test(cleanValue)) {
              // Chuyển "YYYY-MM-DD HH:mm:ss" thành "YYYY-MM-DDTHH:mm:ssZ" hoặc "YYYY-MM-DD" thành "YYYY-MM-DDT00:00:00Z" (nếu thiếu time)
              dateValue = cleanValue.length === 10 
                ? `${cleanValue}T00:00:00Z` 
                : `${cleanValue.replace(' ', 'T')}Z`;
            }
          }
          const date = new Date(dateValue);
          value = isNaN(date.getTime()) ? null : date;
        } catch (e) { value = null; }
      }
      else if (TYPE_CONFIG.JSON.has(newKey)) {
        if (typeof value === 'string') {
          try { value = JSON.parse(value); } catch (e) { value = null; }
        } else if (typeof value !== 'object') { value = null; }
      }
      else if (TYPE_CONFIG.TEXT.has(newKey)) {
        value = String(value);
      }
      else if (TYPE_CONFIG.BOOLEAN.has(newKey)) {
        value = Boolean(value);
      }
      sanitizedRow[newKey] = value;
    }
  }
  return sanitizedRow;
}

export async function writeDataToDatabase(templateName, dataRows, userId, taskId = null) {
  // 1. Kiểm tra đầu vào
  if (!dataRows || dataRows.length === 0) {
    console.log(`DB Writer: No data to write/upsert for "${templateName}".`);
    return { success: true, count: 0 };
  }

  // 2. Tìm config
  const config = TEMPLATE_MAP[templateName];
  if (!config || !config.tableName || !config.conflictTarget) {
    console.warn(`DB Writer: Incomplete config for template: "${templateName}"`);
    return { success: false, count: 0, error: `Incomplete config for template: ${templateName}` };
  }

  // Thêm user id vào conflictTarget (Đây là các cột xác định tính duy nhất)
  const { tableName } = config;
  const conflictTarget = [...config.conflictTarget, "user_id"];

  // 3. Chuẩn hóa dữ liệu
  const sanitizedData = dataRows.map((row, index) => _transformAndSanitizeRow(row, index + 1, userId));

  // 4. Lọc dữ liệu rác
  const initialCount = sanitizedData.length;
  let filteredData = sanitizedData;

  // 4.A Cải tiến: Lọc bỏ những dòng báo cáo mà TẤT CẢ các chỉ số đo lường (int, float, decimal) đều bằng 0.
  // Điều này giúp loại bỏ triệt theo các dòng rác (vd: ngày không có impression, click hay cost nào)
  // [NEW] Logic này sẽ bị bỏ qua nếu config.ignore_filter_metrics = true (Dùng cho các bảng không phải report như Conversations, Customers)
  if (!config.ignore_filter_metrics) {
    // Xác định các cột số có trong dữ liệu để in debug
    const sampleRow = sanitizedData[0] || {};
    const numericColumns = Object.keys(sampleRow).filter(key =>
      TYPE_CONFIG.FLOAT.has(key) || TYPE_CONFIG.INTEGER.has(key) || TYPE_CONFIG.DECIMAL.has(key)
    );

    if (numericColumns.length > 0) {
      console.log(`DB Writer (${templateName}): Đang lọc các row dựa trên metrics: ${numericColumns.join(', ')}`);
    }

    filteredData = filteredData.filter(row => {
      let hasNumericField = false;
      let hasNonZeroMetric = false;

      // Duyệt qua các cột số đã xác định
      for (const key of numericColumns) {
        hasNumericField = true;
        const val = row[key];
        // Nếu giá trị là số và khác 0 (có thể là số dương hoặc âm)
        if (typeof val === 'number' && val !== 0) {
          hasNonZeroMetric = true;
          break; // Chỉ cần 1 metric khác 0 là đủ điều kiện giữ lại
        }
        // Trường hợp DECIMAL lưu dưới dạng string
        if (typeof val === 'string' && parseFloat(val) !== 0 && !isNaN(parseFloat(val))) {
          hasNonZeroMetric = true;
          break;
        }
      }

      // Nếu dòng có chứa cột số, nhưng KHÔNG CÓ cột nào khác 0 => Lọc bỏ
      if (hasNumericField && !hasNonZeroMetric) {
        return false;
      }

      return true; // Giữ lại
    });

    const filteredOutCount = initialCount - filteredData.length;
    if (filteredOutCount > 0) {
      console.log(`DB Writer (${templateName}): Filtered out ${filteredOutCount} junk rows (all metrics were zero).`);
    }
  }

  // 4.B Lọc riêng theo spend (vẫn giữ logic cũ nếu template đòi hỏi)
  if (config.filter_spend) {
    filteredData = filteredData.filter(row =>
      row.spend !== undefined && row.spend !== null && typeof row.spend === 'number' && row.spend >= 0
    );
  }

  if (config.filterNullMetrics && Array.isArray(config.filterNullMetrics)) {
    filteredData = filteredData.filter(row => {
      return config.filterNullMetrics.every(metric =>
        row[metric] !== null && row[metric] !== undefined
      );
    });
  }

  const deduplicatedData = filteredData;
  if (deduplicatedData.length === 0) {
    console.log(`DB Writer (${templateName}): No valid rows remaining after filtering/deduplicating.`);
    return { success: true, count: 0 };
  }

  // 5: Chuẩn hóa cột
  const allPossibleColumns = new Set();

  allPossibleColumns.add('pkId');

  deduplicatedData.forEach(row => {
    Object.keys(row).forEach(key => {
      if (key !== 'createdAt' && key !== 'updatedAt') {
        allPossibleColumns.add(key);
      }
    });
  });

  const finalColumns = Array.from(allPossibleColumns);

  // Tạo data chuẩn hóa (fill null)
  const normalizedData = deduplicatedData.map(row => {
    const normalizedRow = {};
    for (const col of finalColumns) {
      if (col === 'pkId') {
        // [FIX] Tự sinh UUID nếu row chưa có
        normalizedRow[col] = row[col] || randomUUID();
      } else {
        normalizedRow[col] = Object.prototype.hasOwnProperty.call(row, col) ? row[col] : null;
      }
    }
    return normalizedRow;
  });

  if (normalizedData.length === 0) {
    return { success: true, count: 0 };
  }

  const dataChunks = chunkArray(normalizedData, config.batchSize || DB_BATCH_SIZE_ROWS);
  let totalUpsertedCount = 0;
  let allInsertValues = [];

  console.log(`DB Writer (${templateName}): Preparing UPSERT transaction for ${normalizedData.length} rows.`);

  try {
    console.log(`DB Writer (${templateName}): Start processing chunks...`);

    for (const [index, chunk] of dataChunks.entries()) {
      if (chunk.length === 0) continue;

      // [FIX] Sử dụng setTimeout kết hợp setImmediate để nhường hẳn Thread cho I/O (Redis lock renewal, DB Queue)
      // Cứ 5 chunks (2500 dòng) ta cho NodeJS nghỉ ngơi 20ms để xử lý các event mạng của BullMQ
      if (index > 0 && index % 5 === 0) {
        await new Promise(resolve => setTimeout(resolve, 20));
      } else {
        await new Promise(resolve => setImmediate(resolve));
      }

      if (taskId && await taskSignal.checkStopSignal(taskId)) throw new Error('CANCELLED');

      console.log(`   -> Processing chunk ${index + 1}/${dataChunks.length} (${chunk.length} rows)...`);

      // === 6.A. Xây dựng phần INSERT ===
      const columnsSql = finalColumns.map(col => `"${col}"`).join(", ");

      // Tạo placeholders ($1, $2...) và cast kiểu dữ liệu
      const valuePlaceholders = chunk.map((_, rowIndex) =>
        `(${finalColumns.map((col, colIndex) => {
          const paramIndex = rowIndex * finalColumns.length + colIndex + 1;
          let castType = "";
          if (TYPE_CONFIG.DATE.has(col)) castType = "::timestamp";
          else if (TYPE_CONFIG.JSON.has(col)) castType = "::jsonb";
          else if (TYPE_CONFIG.DECIMAL.has(col)) castType = "::decimal";
          return `$${paramIndex}${castType}`;
        }).join(", ")})`
      ).join(", ");

      // Chuẩn bị mảng giá trị phẳng (flat array) để đưa vào executeRawUnsafe
      allInsertValues = chunk.flatMap(row => finalColumns.map(col => {
        const val = row[col];
        if (val === null || val === undefined) return null;
        if (val instanceof Date) return val.toISOString();
        if (TYPE_CONFIG.JSON.has(col) && typeof val === 'object') return JSON.stringify(val);
        if (TYPE_CONFIG.DECIMAL.has(col)) return String(val);
        if (TYPE_CONFIG.BOOLEAN.has(col)) return Boolean(val);
        if (TYPE_CONFIG.INTEGER.has(col) || TYPE_CONFIG.FLOAT.has(col)) return Number(val);
        return String(val);
      }));

      // === 6.B. Xây dựng phần ON CONFLICT (Upsert Logic) ===

      // Xác định các cột Conflict (để đưa vào mệnh đề ON CONFLICT)
      const conflictTargetSql = conflictTarget.map(col => `"${col}"`).join(", ");

      // Xác định các cột cần Update (SET ... = EXCLUDED...)
      // Chúng ta update tất cả các cột TRỪ các cột nằm trong conflictTarget (khóa chính)
      const columnsToUpdate = finalColumns.filter(col =>
        !conflictTarget.includes(col) && col !== 'updatedAt' && col !== 'createdAt'
      );

      let updateClause = "";
      if (columnsToUpdate.length > 0) {

        const setStatements = columnsToUpdate.map(col => `"${col}" = EXCLUDED."${col}"`);

        setStatements.push(`"updatedAt" = CURRENT_TIMESTAMP`);

        // 3. Nối lại thành chuỗi
        updateClause = `DO UPDATE SET ${setStatements.join(", ")}`;

      } else {
        // Trường hợp hiếm: Bảng chỉ toàn khóa chính, không có dữ liệu khác để update
        updateClause = `DO NOTHING`;
      }

      // === 6.C. Ghép câu lệnh SQL hoàn chỉnh ===
      const upsertSql = `
        INSERT INTO "${tableName}" (${columnsSql}) 
        VALUES ${valuePlaceholders}
        ON CONFLICT (${conflictTargetSql}) 
        ${updateClause};
      `;

      // 7. Thực thi lệnh UPSERT (sử dụng thẳng prisma thay vì qua biến tx)
      const resultCount = await prisma.$executeRawUnsafe(upsertSql, ...allInsertValues);

      totalUpsertedCount += resultCount;

      console.log(`   ... Chunk ${index + 1} done. Rows processed: ${resultCount}`);
    }

    console.log(`DB Writer (${templateName}): Process successful.`);
    console.log(`   - Total Rows Upserted: ${totalUpsertedCount}`);

    return { success: true, count: totalUpsertedCount };

  } catch (e) {
    console.error(`DB Writer (${templateName}): Transaction FAILED and was Rolled Back:`, e.message);
    console.error("   - Insert Value count (last chunk):", allInsertValues?.length || "N/A");
    if (e.message && e.message.includes("is of type")) {
      console.error("   - Potential type mismatch detected by DB.");
    }
    return { success: false, count: 0, error: e.message };
  }
}