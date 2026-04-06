-- CreateTable
CREATE TABLE "pan_conversations_full" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pageId" TEXT,
    "page_name" TEXT,
    "conversationId" TEXT,
    "psid" TEXT,
    "threadKey" TEXT,
    "pageUid" TEXT,
    "snippet" TEXT,
    "type" TEXT,
    "unread" TEXT,
    "is_read" TEXT,
    "tags" TEXT,
    "has_phone" TEXT,
    "is_banned" TEXT,
    "lastMessageText" TEXT,
    "lastMessageSender" TEXT,
    "lastMessageTime" TIMESTAMP(3),
    "customerIds" TEXT,
    "customerNames" TEXT,
    "customerFbIds" TEXT,
    "recentPhoneNumbers" TEXT,
    "ad_clicks" TEXT,
    "assigneeNames" TEXT,
    "assigneeIds" TEXT,
    "recentSeenUsers" TEXT,
    "inserted_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "pan_conversations_full_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "pan_ads_campaigns" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pageId" TEXT,
    "page_name" TEXT,
    "accountId" TEXT,
    "adId" TEXT,
    "adsetId" TEXT,
    "budgetRemaining" DOUBLE PRECISION,
    "dailyBudget" DOUBLE PRECISION,
    "currency" TEXT,
    "status" TEXT,

    CONSTRAINT "pan_ads_campaigns_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "pan_customers" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pageId" TEXT,
    "page_name" TEXT,
    "psid" TEXT,
    "pageCustomerId" TEXT,
    "customerId" TEXT,
    "customerName" TEXT,
    "phoneNumbers" TEXT,
    "gender" TEXT,
    "birthday" TEXT,
    "livesIn" TEXT,
    "canInbox" TEXT,
    "threadId" TEXT,
    "conversationLink" TEXT,
    "latestNote" TEXT,
    "noteCreator" TEXT,
    "orderIdInNote" TEXT,
    "inserted_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "pan_customers_pkey" PRIMARY KEY ("pkId")
);

-- CreateIndex
CREATE INDEX "pan_conversations_full_user_id_idx" ON "pan_conversations_full"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "pan_conversations_full_user_id_pageId_conversationId_key" ON "pan_conversations_full"("user_id", "pageId", "conversationId");

-- CreateIndex
CREATE INDEX "pan_ads_campaigns_user_id_idx" ON "pan_ads_campaigns"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "pan_ads_campaigns_user_id_accountId_adId_key" ON "pan_ads_campaigns"("user_id", "accountId", "adId");

-- CreateIndex
CREATE INDEX "pan_customers_user_id_idx" ON "pan_customers"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "pan_customers_user_id_pageId_psid_key" ON "pan_customers"("user_id", "pageId", "psid");
