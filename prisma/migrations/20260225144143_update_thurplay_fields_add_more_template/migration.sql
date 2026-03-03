-- AlterTable
ALTER TABLE "fad_account_daily_report" ADD COLUMN     "addsToCart" INTEGER,
ADD COLUMN     "checkoutsInitiated" INTEGER,
ADD COLUMN     "completedRegistration" INTEGER,
ADD COLUMN     "costPerAddToCart" DOUBLE PRECISION,
ADD COLUMN     "costPerCheckoutInitiated" DOUBLE PRECISION,
ADD COLUMN     "costPerCompletedRegistration" DOUBLE PRECISION,
ADD COLUMN     "costPerLandingPageView" DOUBLE PRECISION,
ADD COLUMN     "costPerThruPlay" DOUBLE PRECISION,
ADD COLUMN     "costPerUniqueLinkClick" DOUBLE PRECISION,
ADD COLUMN     "landingPageViews" INTEGER,
ADD COLUMN     "leadsConversionValue" DOUBLE PRECISION,
ADD COLUMN     "linkClicks" INTEGER,
ADD COLUMN     "postComments" INTEGER,
ADD COLUMN     "thruPlay" INTEGER;

-- AlterTable
ALTER TABLE "fad_ad_daily_report" ADD COLUMN     "addsToCart" INTEGER,
ADD COLUMN     "checkoutsInitiated" INTEGER,
ADD COLUMN     "completedRegistration" INTEGER,
ADD COLUMN     "costPageLikes" DOUBLE PRECISION,
ADD COLUMN     "costPerAddToCart" DOUBLE PRECISION,
ADD COLUMN     "costPerCheckoutInitiated" DOUBLE PRECISION,
ADD COLUMN     "costPerCompletedRegistration" DOUBLE PRECISION,
ADD COLUMN     "costPerLandingPageView" DOUBLE PRECISION,
ADD COLUMN     "costPerThruPlay" DOUBLE PRECISION,
ADD COLUMN     "costPerUniqueLinkClick" DOUBLE PRECISION,
ADD COLUMN     "landingPageViews" INTEGER,
ADD COLUMN     "leadsConversionValue" DOUBLE PRECISION,
ADD COLUMN     "linkClicks" INTEGER,
ADD COLUMN     "pageLikes" INTEGER,
ADD COLUMN     "postComments" INTEGER,
ADD COLUMN     "thruPlay" INTEGER;

-- AlterTable
ALTER TABLE "fad_ad_performance_report" ADD COLUMN     "addsToCart" INTEGER,
ADD COLUMN     "checkoutsInitiated" INTEGER,
ADD COLUMN     "completedRegistration" INTEGER,
ADD COLUMN     "costPerAddToCart" DOUBLE PRECISION,
ADD COLUMN     "costPerCheckoutInitiated" DOUBLE PRECISION,
ADD COLUMN     "costPerCompletedRegistration" DOUBLE PRECISION,
ADD COLUMN     "costPerLandingPageView" DOUBLE PRECISION,
ADD COLUMN     "costPerThruPlay" DOUBLE PRECISION,
ADD COLUMN     "costPerUniqueLinkClick" DOUBLE PRECISION,
ADD COLUMN     "landingPageViews" INTEGER,
ADD COLUMN     "leadsConversionValue" DOUBLE PRECISION,
ADD COLUMN     "linkClicks" INTEGER,
ADD COLUMN     "postComments" INTEGER,
ADD COLUMN     "thruPlay" INTEGER;

-- AlterTable
ALTER TABLE "fad_ad_set_daily_report" ADD COLUMN     "completedRegistration" INTEGER,
ADD COLUMN     "costPerCompletedRegistration" DOUBLE PRECISION,
ADD COLUMN     "costPerThruPlay" DOUBLE PRECISION,
ADD COLUMN     "thruPlay" INTEGER;

-- AlterTable
ALTER TABLE "fad_ad_set_performance_report" ADD COLUMN     "addsToCart" INTEGER,
ADD COLUMN     "checkoutsInitiated" INTEGER,
ADD COLUMN     "completedRegistration" INTEGER,
ADD COLUMN     "costPerAddToCart" DOUBLE PRECISION,
ADD COLUMN     "costPerCheckoutInitiated" DOUBLE PRECISION,
ADD COLUMN     "costPerCompletedRegistration" DOUBLE PRECISION,
ADD COLUMN     "costPerLandingPageView" DOUBLE PRECISION,
ADD COLUMN     "costPerThruPlay" DOUBLE PRECISION,
ADD COLUMN     "costPerUniqueLinkClick" DOUBLE PRECISION,
ADD COLUMN     "landingPageViews" INTEGER,
ADD COLUMN     "leadsConversionValue" DOUBLE PRECISION,
ADD COLUMN     "linkClicks" INTEGER,
ADD COLUMN     "postComments" INTEGER,
ADD COLUMN     "thruPlay" INTEGER;

-- AlterTable
ALTER TABLE "fad_campaign_daily_report" ADD COLUMN     "addsToCart" INTEGER,
ADD COLUMN     "checkoutsInitiated" INTEGER,
ADD COLUMN     "completedRegistration" INTEGER,
ADD COLUMN     "costPerAddToCart" DOUBLE PRECISION,
ADD COLUMN     "costPerCheckoutInitiated" DOUBLE PRECISION,
ADD COLUMN     "costPerCompletedRegistration" DOUBLE PRECISION,
ADD COLUMN     "costPerLandingPageView" DOUBLE PRECISION,
ADD COLUMN     "costPerThruPlay" DOUBLE PRECISION,
ADD COLUMN     "costPerUniqueLinkClick" DOUBLE PRECISION,
ADD COLUMN     "landingPageViews" INTEGER,
ADD COLUMN     "leadsConversionValue" DOUBLE PRECISION,
ADD COLUMN     "linkClicks" INTEGER,
ADD COLUMN     "postComments" INTEGER,
ADD COLUMN     "thruPlay" INTEGER;

-- AlterTable
ALTER TABLE "fad_campaign_overview_report" ADD COLUMN     "completedRegistration" INTEGER,
ADD COLUMN     "costPerCompletedRegistration" DOUBLE PRECISION,
ADD COLUMN     "costPerThruPlay" DOUBLE PRECISION,
ADD COLUMN     "thruPlay" INTEGER;

-- AlterTable
ALTER TABLE "fad_campaign_performance_by_age" ADD COLUMN     "completedRegistration" INTEGER,
ADD COLUMN     "costPerCompletedRegistration" DOUBLE PRECISION,
ADD COLUMN     "costPerThruPlay" DOUBLE PRECISION,
ADD COLUMN     "thruPlay" INTEGER;

-- AlterTable
ALTER TABLE "fad_campaign_performance_by_gender" ADD COLUMN     "completedRegistration" INTEGER,
ADD COLUMN     "costPerCompletedRegistration" DOUBLE PRECISION,
ADD COLUMN     "costPerThruPlay" DOUBLE PRECISION,
ADD COLUMN     "thruPlay" INTEGER;

-- AlterTable
ALTER TABLE "fad_campaign_performance_by_platform" ADD COLUMN     "completedRegistration" INTEGER,
ADD COLUMN     "costPerCompletedRegistration" DOUBLE PRECISION,
ADD COLUMN     "costPerThruPlay" DOUBLE PRECISION,
ADD COLUMN     "thruPlay" INTEGER;

-- AlterTable
ALTER TABLE "fad_campaign_performance_by_region" ADD COLUMN     "completedRegistration" INTEGER,
ADD COLUMN     "costPerCompletedRegistration" DOUBLE PRECISION,
ADD COLUMN     "costPerThruPlay" DOUBLE PRECISION,
ADD COLUMN     "thruPlay" INTEGER;

-- CreateTable
CREATE TABLE "fad_campaign_performance_by_hour" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "campaign_id" TEXT,
    "campaign_name" TEXT,
    "account_id" TEXT,
    "account_name" TEXT,
    "hour_of_day" TEXT,
    "date_start" TIMESTAMP(3),
    "date_stop" TIMESTAMP(3),
    "spend" DOUBLE PRECISION,
    "impressions" INTEGER,
    "clicks" INTEGER,
    "ctr" DOUBLE PRECISION,
    "cpc" DOUBLE PRECISION,
    "cpm" DOUBLE PRECISION,
    "newMessagingConnections" INTEGER,
    "costPerNewMessaging" DOUBLE PRECISION,
    "leads" INTEGER,
    "costLeads" DOUBLE PRECISION,
    "purchases" INTEGER,
    "costPurchases" DOUBLE PRECISION,
    "purchaseValue" DOUBLE PRECISION,
    "purchaseROAS" DOUBLE PRECISION,
    "completedRegistration" INTEGER,
    "costPerCompletedRegistration" DOUBLE PRECISION,
    "thruPlay" INTEGER,
    "costPerThruPlay" DOUBLE PRECISION,

    CONSTRAINT "fad_campaign_performance_by_hour_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "fad_campaign_perf_by_age_gender" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "campaign_id" TEXT,
    "campaign_name" TEXT,
    "account_id" TEXT,
    "account_name" TEXT,
    "age" TEXT,
    "gender" TEXT,
    "spend" DOUBLE PRECISION,
    "newMessagingConnections" INTEGER,
    "costPerNewMessaging" DOUBLE PRECISION,
    "leads" INTEGER,
    "costLeads" DOUBLE PRECISION,
    "purchases" INTEGER,
    "costPurchases" DOUBLE PRECISION,
    "purchaseValue" DOUBLE PRECISION,
    "purchaseROAS" DOUBLE PRECISION,
    "websitePurchases" INTEGER,
    "onFacebookPurchases" INTEGER,
    "completedRegistration" INTEGER,
    "costPerCompletedRegistration" DOUBLE PRECISION,
    "thruPlay" INTEGER,
    "costPerThruPlay" DOUBLE PRECISION,
    "date_start" TIMESTAMP(3),
    "date_stop" TIMESTAMP(3),

    CONSTRAINT "fad_campaign_perf_by_age_gender_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "fad_ad_creative_daily_report" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id" TEXT,
    "name" TEXT,
    "adset_id" TEXT,
    "adset_name" TEXT,
    "campaign_id" TEXT,
    "campaign_name" TEXT,
    "account_id" TEXT,
    "account_name" TEXT,
    "status" TEXT,
    "effective_status" TEXT,
    "creative_id" TEXT,
    "actor_id" TEXT,
    "page_name" TEXT,
    "creative_title" TEXT,
    "creative_body" TEXT,
    "creative_thumbnail_url" TEXT,
    "creative_thumbnail_raw_url" TEXT,
    "creative_link" TEXT,
    "spend" DOUBLE PRECISION,
    "impressions" INTEGER,
    "reach" INTEGER,
    "clicks" INTEGER,
    "ctr" DOUBLE PRECISION,
    "cpc" DOUBLE PRECISION,
    "cpm" DOUBLE PRECISION,
    "frequency" DOUBLE PRECISION,
    "postComments" INTEGER,
    "linkClicks" INTEGER,
    "newMessagingConnections" INTEGER,
    "costPerNewMessaging" DOUBLE PRECISION,
    "leads" INTEGER,
    "costLeads" DOUBLE PRECISION,
    "purchases" INTEGER,
    "costPurchases" DOUBLE PRECISION,
    "purchaseValue" DOUBLE PRECISION,
    "purchaseROAS" DOUBLE PRECISION,
    "completedRegistration" INTEGER,
    "costPerCompletedRegistration" DOUBLE PRECISION,
    "thruPlay" INTEGER,
    "costPerThruPlay" DOUBLE PRECISION,
    "videoViews3s" INTEGER,
    "videoViews30s" INTEGER,
    "videoViewsP25" INTEGER,
    "videoViewsP50" INTEGER,
    "videoViewsP75" INTEGER,
    "videoViewsP95" INTEGER,
    "videoViewsP100" INTEGER,
    "videoThruPlay" INTEGER,
    "avgTimeWatched" DOUBLE PRECISION,
    "videoPlays" INTEGER,
    "date_start" TIMESTAMP(3),
    "date_stop" TIMESTAMP(3),

    CONSTRAINT "fad_ad_creative_daily_report_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "fad_age_gender_detailed_report" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "date_start" TIMESTAMP(3),
    "date_stop" TIMESTAMP(3),
    "account_id" TEXT,
    "account_name" TEXT,
    "campaign_id" TEXT,
    "campaign_name" TEXT,
    "adset_id" TEXT,
    "adset_name" TEXT,
    "id" TEXT,
    "name" TEXT,
    "age" TEXT,
    "gender" TEXT,
    "creative_id" TEXT,
    "creative_thumbnail_url" TEXT,
    "creative_link" TEXT,
    "spend" DOUBLE PRECISION,
    "impressions" INTEGER,
    "reach" INTEGER,
    "clicks" INTEGER,
    "cpc" DOUBLE PRECISION,
    "cpm" DOUBLE PRECISION,
    "ctr" DOUBLE PRECISION,
    "frequency" DOUBLE PRECISION,
    "inlineLinkClicks" INTEGER,
    "outboundClicks" INTEGER,
    "inlineLinkCtr" DOUBLE PRECISION,
    "outboundClickCtr" DOUBLE PRECISION,
    "newMessagingConnections" INTEGER,
    "costPerNewMessaging" DOUBLE PRECISION,
    "postComments" INTEGER,
    "postEngagements" INTEGER,
    "postReactions" INTEGER,
    "landingPageViews" INTEGER,
    "costPerLandingPageView" DOUBLE PRECISION,
    "thruPlay" INTEGER,
    "costPerThruPlay" DOUBLE PRECISION,
    "videoViewsP25" INTEGER,
    "videoViewsP50" INTEGER,
    "videoViewsP75" INTEGER,
    "videoViewsP95" INTEGER,
    "videoViewsP100" INTEGER,

    CONSTRAINT "fad_age_gender_detailed_report_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "fad_location_detailed_report" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "date_start" TIMESTAMP(3),
    "date_stop" TIMESTAMP(3),
    "account_id" TEXT,
    "account_name" TEXT,
    "campaign_id" TEXT,
    "campaign_name" TEXT,
    "adset_id" TEXT,
    "adset_name" TEXT,
    "id" TEXT,
    "name" TEXT,
    "country" TEXT,
    "region" TEXT,
    "creative_id" TEXT,
    "creative_thumbnail_url" TEXT,
    "spend" DOUBLE PRECISION,
    "impressions" INTEGER,
    "reach" INTEGER,
    "clicks" INTEGER,
    "cpc" DOUBLE PRECISION,
    "cpm" DOUBLE PRECISION,
    "ctr" DOUBLE PRECISION,
    "frequency" DOUBLE PRECISION,
    "inlineLinkClicks" INTEGER,
    "outboundClicks" INTEGER,
    "newMessagingConnections" INTEGER,
    "costPerNewMessaging" DOUBLE PRECISION,
    "postComments" INTEGER,
    "postEngagements" INTEGER,
    "landingPageViews" INTEGER,
    "costPerLandingPageView" DOUBLE PRECISION,
    "videoPlays" INTEGER,
    "thruPlay" INTEGER,

    CONSTRAINT "fad_location_detailed_report_pkey" PRIMARY KEY ("pkId")
);

-- CreateIndex
CREATE INDEX "fad_campaign_performance_by_hour_user_id_idx" ON "fad_campaign_performance_by_hour"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "fad_campaign_performance_by_hour_user_id_account_id_campaig_key" ON "fad_campaign_performance_by_hour"("user_id", "account_id", "campaign_id", "date_start", "date_stop", "hour_of_day");

-- CreateIndex
CREATE INDEX "fad_campaign_perf_by_age_gender_user_id_idx" ON "fad_campaign_perf_by_age_gender"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "fad_campaign_perf_by_age_gender_user_id_account_id_campaign_key" ON "fad_campaign_perf_by_age_gender"("user_id", "account_id", "campaign_id", "date_start", "date_stop", "age", "gender");

-- CreateIndex
CREATE INDEX "fad_ad_creative_daily_report_user_id_idx" ON "fad_ad_creative_daily_report"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "fad_ad_creative_daily_report_user_id_account_id_campaign_id_key" ON "fad_ad_creative_daily_report"("user_id", "account_id", "campaign_id", "adset_id", "id", "date_start", "date_stop");

-- CreateIndex
CREATE INDEX "fad_age_gender_detailed_report_user_id_idx" ON "fad_age_gender_detailed_report"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "fad_age_gender_detailed_report_user_id_account_id_campaign__key" ON "fad_age_gender_detailed_report"("user_id", "account_id", "campaign_id", "adset_id", "id", "date_start", "date_stop", "age", "gender");

-- CreateIndex
CREATE INDEX "fad_location_detailed_report_user_id_idx" ON "fad_location_detailed_report"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "fad_location_detailed_report_user_id_account_id_campaign_id_key" ON "fad_location_detailed_report"("user_id", "account_id", "campaign_id", "adset_id", "id", "date_start", "date_stop", "country", "region");
