-- CreateTable
CREATE TABLE "pan_stat_users" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pageId" TEXT,
    "page_name" TEXT,
    "userName" TEXT,
    "userFbId" TEXT,
    "inboxCount" INTEGER,
    "commentCount" INTEGER,
    "uniqueInboxCount" INTEGER,
    "uniqueCommentCount" INTEGER,
    "phoneNumberCount" INTEGER,
    "privateReplyCount" INTEGER,
    "avgResponseTime" DOUBLE PRECISION,
    "hour" TEXT,

    CONSTRAINT "pan_stat_users_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "pan_stat_pages" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pageId" TEXT,
    "page_name" TEXT,
    "hour" TEXT,
    "newInboxCount" INTEGER,
    "pageInboxCount" INTEGER,
    "customerInboxCount" INTEGER,
    "inboxInteractiveCount" INTEGER,
    "pageCommentCount" INTEGER,
    "customerCommentCount" INTEGER,
    "newCustomerCount" INTEGER,
    "phoneNumberCount" INTEGER,
    "uniquePhoneNumberCount" INTEGER,
    "websiteUniqueReferral" INTEGER,
    "websiteGuestReferral" INTEGER,

    CONSTRAINT "pan_stat_pages_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "pan_conversations_ads" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pageId" TEXT,
    "page_name" TEXT,
    "conversationId" TEXT,
    "threadKey" TEXT,
    "psid" TEXT,
    "customerName" TEXT,
    "customerFbId" TEXT,
    "customerId" TEXT,
    "ad_clicks" TEXT,
    "is_banned" TEXT,
    "assigneeNames" TEXT,
    "assigneeIds" TEXT,
    "recentSeenUsers" TEXT,
    "recentPhoneNumbers" TEXT,
    "tags" TEXT,
    "inserted_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "pan_conversations_ads_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "pan_ads" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pageId" TEXT,
    "page_name" TEXT,
    "adName" TEXT,
    "status" TEXT,
    "currency" TEXT,
    "reach" INTEGER,
    "impressions" INTEGER,
    "spend" DOUBLE PRECISION,

    CONSTRAINT "pan_ads_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "pan_engagements" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pageId" TEXT,
    "page_name" TEXT,
    "hour" TEXT,
    "inbox" INTEGER,
    "comment" INTEGER,
    "total" INTEGER,
    "newCustomer" INTEGER,
    "newCustomerFromInbox" INTEGER,
    "newCustomerReplied" INTEGER,
    "customerEngagementNewInbox" INTEGER,

    CONSTRAINT "pan_engagements_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "pan_stat_tags" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pageId" TEXT,
    "page_name" TEXT,
    "date" TEXT,
    "tagId" TEXT,
    "tagName" TEXT,
    "tagColor" TEXT,
    "count" INTEGER,

    CONSTRAINT "pan_stat_tags_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "pan_posts" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pageId" TEXT,
    "page_name" TEXT,
    "postId" TEXT,
    "postType" TEXT,
    "message" TEXT,
    "fromId" TEXT,
    "fromName" TEXT,
    "commentCount" INTEGER,
    "phoneNumberCount" INTEGER,
    "likeCount" INTEGER,
    "loveCount" INTEGER,
    "hahaCount" INTEGER,
    "wowCount" INTEGER,
    "sadCount" INTEGER,
    "angryCount" INTEGER,
    "careCount" INTEGER,
    "inserted_at" TIMESTAMP(3),

    CONSTRAINT "pan_posts_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "pan_tags" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pageId" TEXT,
    "page_name" TEXT,
    "tagId" TEXT,
    "tagText" TEXT,
    "tagColor" TEXT,
    "tagLightenColor" TEXT,

    CONSTRAINT "pan_tags_pkey" PRIMARY KEY ("pkId")
);

-- CreateIndex
CREATE INDEX "pan_stat_users_user_id_idx" ON "pan_stat_users"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "pan_stat_users_user_id_pageId_userFbId_hour_key" ON "pan_stat_users"("user_id", "pageId", "userFbId", "hour");

-- CreateIndex
CREATE INDEX "pan_stat_pages_user_id_idx" ON "pan_stat_pages"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "pan_stat_pages_user_id_pageId_hour_key" ON "pan_stat_pages"("user_id", "pageId", "hour");

-- CreateIndex
CREATE INDEX "pan_conversations_ads_user_id_idx" ON "pan_conversations_ads"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "pan_conversations_ads_user_id_pageId_conversationId_key" ON "pan_conversations_ads"("user_id", "pageId", "conversationId");

-- CreateIndex
CREATE INDEX "pan_ads_user_id_idx" ON "pan_ads"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "pan_ads_user_id_pageId_adName_key" ON "pan_ads"("user_id", "pageId", "adName");

-- CreateIndex
CREATE INDEX "pan_engagements_user_id_idx" ON "pan_engagements"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "pan_engagements_user_id_pageId_hour_key" ON "pan_engagements"("user_id", "pageId", "hour");

-- CreateIndex
CREATE INDEX "pan_stat_tags_user_id_idx" ON "pan_stat_tags"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "pan_stat_tags_user_id_pageId_tagId_date_key" ON "pan_stat_tags"("user_id", "pageId", "tagId", "date");

-- CreateIndex
CREATE INDEX "pan_posts_user_id_idx" ON "pan_posts"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "pan_posts_user_id_pageId_postId_key" ON "pan_posts"("user_id", "pageId", "postId");

-- CreateIndex
CREATE INDEX "pan_tags_user_id_idx" ON "pan_tags"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "pan_tags_user_id_pageId_tagId_key" ON "pan_tags"("user_id", "pageId", "tagId");
