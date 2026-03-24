-- CreateTable
CREATE TABLE "gga_campaign_performance_report" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "campaign_id" TEXT,
    "campaign_name" TEXT,
    "account_id" TEXT,
    "account_name" TEXT,
    "campaign_status" TEXT,
    "advertising_channel_type" TEXT,
    "bidding_strategy_type" TEXT,
    "ad_network_type" TEXT,
    "device" TEXT,
    "start_date" TIMESTAMP(3),
    "end_date" TIMESTAMP(3),
    "date" TIMESTAMP(3),
    "currency_code" TEXT,
    "budget" DOUBLE PRECISION,
    "cost" DOUBLE PRECISION,
    "impressions" INTEGER,
    "clicks" INTEGER,
    "ctr" DOUBLE PRECISION,
    "average_cpc" DOUBLE PRECISION,
    "optimization_score" TEXT,
    "conversions" DOUBLE PRECISION,
    "conversions_value" DOUBLE PRECISION,
    "all_conversions" DOUBLE PRECISION,
    "all_conversions_value" DOUBLE PRECISION,
    "cost_per_conversion" DOUBLE PRECISION,
    "value_per_conversion" DOUBLE PRECISION,

    CONSTRAINT "gga_campaign_performance_report_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "gga_campaign_click_type_report" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "campaign_id" TEXT,
    "campaign_name" TEXT,
    "account_id" TEXT,
    "account_name" TEXT,
    "campaign_status" TEXT,
    "click_type" TEXT,
    "device" TEXT,
    "ad_network_type" TEXT,
    "date" TIMESTAMP(3),
    "cost" DOUBLE PRECISION,
    "impressions" INTEGER,
    "clicks" INTEGER,
    "ctr" DOUBLE PRECISION,
    "conversions" DOUBLE PRECISION,
    "all_conversions" DOUBLE PRECISION,

    CONSTRAINT "gga_campaign_click_type_report_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "gga_ad_asset_report" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ad_id" TEXT,
    "asset_id" TEXT,
    "campaign_id" TEXT,
    "campaign_name" TEXT,
    "adgroup_id" TEXT,
    "adgroup_name" TEXT,
    "account_id" TEXT,
    "account_name" TEXT,
    "asset_name" TEXT,
    "asset_type" TEXT,
    "asset_text" TEXT,
    "image_url" TEXT,
    "asset_performance" TEXT,
    "date" TIMESTAMP(3),
    "cost" DOUBLE PRECISION,
    "impressions" INTEGER,
    "clicks" INTEGER,
    "ctr" DOUBLE PRECISION,
    "all_conversions" DOUBLE PRECISION,

    CONSTRAINT "gga_ad_asset_report_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "gga_ad_group_impression_share" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "adgroup_id" TEXT,
    "adgroup_name" TEXT,
    "campaign_id" TEXT,
    "campaign_name" TEXT,
    "account_id" TEXT,
    "account_name" TEXT,
    "date" TIMESTAMP(3),
    "impressions" INTEGER,
    "clicks" INTEGER,
    "cost" DOUBLE PRECISION,
    "search_impression_share" DOUBLE PRECISION,
    "search_rank_lost_impression_share" DOUBLE PRECISION,

    CONSTRAINT "gga_ad_group_impression_share_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "gga_ad_group_performance_report" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "adgroup_id" TEXT,
    "adgroup_name" TEXT,
    "campaign_id" TEXT,
    "campaign_name" TEXT,
    "account_id" TEXT,
    "account_name" TEXT,
    "adgroup_status" TEXT,
    "device" TEXT,
    "ad_network_type" TEXT,
    "currency_code" TEXT,
    "date" TIMESTAMP(3),
    "impressions" INTEGER,
    "clicks" INTEGER,
    "ctr" DOUBLE PRECISION,
    "cost" DOUBLE PRECISION,
    "average_cpc" DOUBLE PRECISION,
    "conversions" DOUBLE PRECISION,
    "conversions_rate" DOUBLE PRECISION,
    "all_conversions" DOUBLE PRECISION,
    "cost_per_conversion" DOUBLE PRECISION,

    CONSTRAINT "gga_ad_group_performance_report_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "gga_ad_performance_report" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ad_id" TEXT,
    "ad_name" TEXT,
    "adgroup_id" TEXT,
    "adgroup_name" TEXT,
    "campaign_id" TEXT,
    "campaign_name" TEXT,
    "account_id" TEXT,
    "account_name" TEXT,
    "ad_status" TEXT,
    "device" TEXT,
    "ad_network_type" TEXT,
    "date" TIMESTAMP(3),
    "impressions" INTEGER,
    "clicks" INTEGER,
    "ctr" DOUBLE PRECISION,
    "cost" DOUBLE PRECISION,
    "average_cpc" DOUBLE PRECISION,
    "conversions" DOUBLE PRECISION,
    "conversions_rate" DOUBLE PRECISION,
    "cost_per_conversion" DOUBLE PRECISION,

    CONSTRAINT "gga_ad_performance_report_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "gga_age_report" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "adgroup_id" TEXT,
    "adgroup_name" TEXT,
    "campaign_id" TEXT,
    "campaign_name" TEXT,
    "account_id" TEXT,
    "account_name" TEXT,
    "age_range" TEXT,
    "device" TEXT,
    "date" TIMESTAMP(3),
    "impressions" INTEGER,
    "clicks" INTEGER,
    "ctr" DOUBLE PRECISION,
    "cost" DOUBLE PRECISION,
    "average_cpc" DOUBLE PRECISION,
    "conversions" DOUBLE PRECISION,
    "all_conversions" DOUBLE PRECISION,
    "cost_per_conversion" DOUBLE PRECISION,

    CONSTRAINT "gga_age_report_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "gga_campaign_conversion_rate" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "campaign_id" TEXT,
    "campaign_name" TEXT,
    "account_id" TEXT,
    "account_name" TEXT,
    "campaign_status" TEXT,
    "device" TEXT,
    "date" TIMESTAMP(3),
    "clicks" INTEGER,
    "conversions" DOUBLE PRECISION,
    "conversions_rate" DOUBLE PRECISION,
    "all_conversions" DOUBLE PRECISION,
    "all_conversions_rate" DOUBLE PRECISION,
    "cost_per_conversion" DOUBLE PRECISION,

    CONSTRAINT "gga_campaign_conversion_rate_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "gga_campaign_impression_share" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "campaign_id" TEXT,
    "campaign_name" TEXT,
    "account_id" TEXT,
    "account_name" TEXT,
    "campaign_status" TEXT,
    "currency_code" TEXT,
    "date" TIMESTAMP(3),
    "impressions" INTEGER,
    "clicks" INTEGER,
    "cost" DOUBLE PRECISION,
    "search_impression_share" DOUBLE PRECISION,
    "search_top_impression_share" DOUBLE PRECISION,
    "search_absolute_top_impression_share" DOUBLE PRECISION,
    "search_budget_lost_impression_share" DOUBLE PRECISION,
    "search_rank_lost_impression_share" DOUBLE PRECISION,
    "top_impression_percentage" DOUBLE PRECISION,
    "absolute_top_impression_percentage" DOUBLE PRECISION,

    CONSTRAINT "gga_campaign_impression_share_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "gga_campaign_view_through_report" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "campaign_id" TEXT,
    "campaign_name" TEXT,
    "account_id" TEXT,
    "account_name" TEXT,
    "campaign_status" TEXT,
    "device" TEXT,
    "ad_network_type" TEXT,
    "date" TIMESTAMP(3),
    "impressions" INTEGER,
    "clicks" INTEGER,
    "cost" DOUBLE PRECISION,
    "view_through_conversions" DOUBLE PRECISION,

    CONSTRAINT "gga_campaign_view_through_report_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "gga_gender_report" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "adgroup_id" TEXT,
    "adgroup_name" TEXT,
    "campaign_id" TEXT,
    "campaign_name" TEXT,
    "account_id" TEXT,
    "account_name" TEXT,
    "gender" TEXT,
    "device" TEXT,
    "date" TIMESTAMP(3),
    "impressions" INTEGER,
    "clicks" INTEGER,
    "ctr" DOUBLE PRECISION,
    "cost" DOUBLE PRECISION,
    "average_cpc" DOUBLE PRECISION,
    "conversions" DOUBLE PRECISION,
    "all_conversions" DOUBLE PRECISION,
    "cost_per_conversion" DOUBLE PRECISION,

    CONSTRAINT "gga_gender_report_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "gga_keyword_performance_report" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "adgroup_id" TEXT,
    "adgroup_name" TEXT,
    "campaign_id" TEXT,
    "campaign_name" TEXT,
    "account_id" TEXT,
    "account_name" TEXT,
    "keyword" TEXT,
    "match_type" TEXT,
    "keyword_status" TEXT,
    "quality_score" INTEGER,
    "device" TEXT,
    "date" TIMESTAMP(3),
    "impressions" INTEGER,
    "clicks" INTEGER,
    "ctr" DOUBLE PRECISION,
    "cost" DOUBLE PRECISION,
    "average_cpc" DOUBLE PRECISION,
    "conversions" DOUBLE PRECISION,
    "all_conversions" DOUBLE PRECISION,
    "cost_per_conversion" DOUBLE PRECISION,

    CONSTRAINT "gga_keyword_performance_report_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "gga_location_report" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "campaign_id" TEXT,
    "campaign_name" TEXT,
    "account_id" TEXT,
    "account_name" TEXT,
    "location_id" TEXT,
    "location_name" TEXT,
    "location_type" TEXT,
    "location_status" TEXT,
    "date" TIMESTAMP(3),
    "impressions" INTEGER,
    "clicks" INTEGER,
    "ctr" DOUBLE PRECISION,
    "cost" DOUBLE PRECISION,
    "conversions" DOUBLE PRECISION,
    "all_conversions" DOUBLE PRECISION,
    "cost_per_conversion" DOUBLE PRECISION,

    CONSTRAINT "gga_location_report_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "gga_search_term_report" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "adgroup_id" TEXT,
    "adgroup_name" TEXT,
    "campaign_id" TEXT,
    "campaign_name" TEXT,
    "account_id" TEXT,
    "account_name" TEXT,
    "search_term" TEXT,
    "device" TEXT,
    "date" TIMESTAMP(3),
    "impressions" INTEGER,
    "clicks" INTEGER,
    "ctr" DOUBLE PRECISION,
    "cost" DOUBLE PRECISION,
    "conversions" DOUBLE PRECISION,
    "all_conversions" DOUBLE PRECISION,
    "cost_per_conversion" DOUBLE PRECISION,

    CONSTRAINT "gga_search_term_report_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "gga_shopping_product_report" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "adgroup_id" TEXT,
    "adgroup_name" TEXT,
    "campaign_id" TEXT,
    "campaign_name" TEXT,
    "account_id" TEXT,
    "account_name" TEXT,
    "product_item_id" TEXT,
    "product_title" TEXT,
    "product_brand" TEXT,
    "product_type_l1" TEXT,
    "date" TIMESTAMP(3),
    "impressions" INTEGER,
    "clicks" INTEGER,
    "ctr" DOUBLE PRECISION,
    "cost" DOUBLE PRECISION,
    "conversions" DOUBLE PRECISION,
    "conversions_value" DOUBLE PRECISION,
    "all_conversions" DOUBLE PRECISION,

    CONSTRAINT "gga_shopping_product_report_pkey" PRIMARY KEY ("pkId")
);

-- CreateIndex
CREATE INDEX "gga_campaign_performance_report_user_id_idx" ON "gga_campaign_performance_report"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "gga_campaign_performance_report_user_id_account_id_campaign_key" ON "gga_campaign_performance_report"("user_id", "account_id", "campaign_id", "date", "device", "ad_network_type");

-- CreateIndex
CREATE INDEX "gga_campaign_click_type_report_user_id_idx" ON "gga_campaign_click_type_report"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "gga_campaign_click_type_report_user_id_account_id_campaign__key" ON "gga_campaign_click_type_report"("user_id", "account_id", "campaign_id", "date", "click_type", "device", "ad_network_type");

-- CreateIndex
CREATE INDEX "gga_ad_asset_report_user_id_idx" ON "gga_ad_asset_report"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "gga_ad_asset_report_user_id_account_id_campaign_id_adgroup__key" ON "gga_ad_asset_report"("user_id", "account_id", "campaign_id", "adgroup_id", "ad_id", "asset_id", "date");

-- CreateIndex
CREATE INDEX "gga_ad_group_impression_share_user_id_idx" ON "gga_ad_group_impression_share"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "gga_ad_group_impression_share_user_id_account_id_campaign_i_key" ON "gga_ad_group_impression_share"("user_id", "account_id", "campaign_id", "adgroup_id", "date");

-- CreateIndex
CREATE INDEX "gga_ad_group_performance_report_user_id_idx" ON "gga_ad_group_performance_report"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "gga_ad_group_performance_report_user_id_account_id_campaign_key" ON "gga_ad_group_performance_report"("user_id", "account_id", "campaign_id", "adgroup_id", "date", "device", "ad_network_type");

-- CreateIndex
CREATE INDEX "gga_ad_performance_report_user_id_idx" ON "gga_ad_performance_report"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "gga_ad_performance_report_user_id_account_id_campaign_id_ad_key" ON "gga_ad_performance_report"("user_id", "account_id", "campaign_id", "adgroup_id", "ad_id", "date", "device", "ad_network_type");

-- CreateIndex
CREATE INDEX "gga_age_report_user_id_idx" ON "gga_age_report"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "gga_age_report_user_id_account_id_campaign_id_adgroup_id_da_key" ON "gga_age_report"("user_id", "account_id", "campaign_id", "adgroup_id", "date", "device", "age_range");

-- CreateIndex
CREATE INDEX "gga_campaign_conversion_rate_user_id_idx" ON "gga_campaign_conversion_rate"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "gga_campaign_conversion_rate_user_id_account_id_campaign_id_key" ON "gga_campaign_conversion_rate"("user_id", "account_id", "campaign_id", "date", "device");

-- CreateIndex
CREATE INDEX "gga_campaign_impression_share_user_id_idx" ON "gga_campaign_impression_share"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "gga_campaign_impression_share_user_id_account_id_campaign_i_key" ON "gga_campaign_impression_share"("user_id", "account_id", "campaign_id", "date");

-- CreateIndex
CREATE INDEX "gga_campaign_view_through_report_user_id_idx" ON "gga_campaign_view_through_report"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "gga_campaign_view_through_report_user_id_account_id_campaig_key" ON "gga_campaign_view_through_report"("user_id", "account_id", "campaign_id", "date", "device", "ad_network_type");

-- CreateIndex
CREATE INDEX "gga_gender_report_user_id_idx" ON "gga_gender_report"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "gga_gender_report_user_id_account_id_campaign_id_adgroup_id_key" ON "gga_gender_report"("user_id", "account_id", "campaign_id", "adgroup_id", "date", "device", "gender");

-- CreateIndex
CREATE INDEX "gga_keyword_performance_report_user_id_idx" ON "gga_keyword_performance_report"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "gga_keyword_performance_report_user_id_account_id_campaign__key" ON "gga_keyword_performance_report"("user_id", "account_id", "campaign_id", "adgroup_id", "keyword", "date", "device", "match_type");

-- CreateIndex
CREATE INDEX "gga_location_report_user_id_idx" ON "gga_location_report"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "gga_location_report_user_id_account_id_campaign_id_location_key" ON "gga_location_report"("user_id", "account_id", "campaign_id", "location_id", "date");

-- CreateIndex
CREATE INDEX "gga_search_term_report_user_id_idx" ON "gga_search_term_report"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "gga_search_term_report_user_id_account_id_campaign_id_adgro_key" ON "gga_search_term_report"("user_id", "account_id", "campaign_id", "adgroup_id", "search_term", "date", "device");

-- CreateIndex
CREATE INDEX "gga_shopping_product_report_user_id_idx" ON "gga_shopping_product_report"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "gga_shopping_product_report_user_id_account_id_campaign_id__key" ON "gga_shopping_product_report"("user_id", "account_id", "campaign_id", "adgroup_id", "product_item_id", "date");
