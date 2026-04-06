/*
  Warnings:

  - A unique constraint covering the columns `[user_id,pageId,conversationId,ad_clicks]` on the table `pan_conversations_ads` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."pan_conversations_ads_user_id_pageId_conversationId_key";

-- CreateIndex
CREATE UNIQUE INDEX "pan_conversations_ads_user_id_pageId_conversationId_ad_clic_key" ON "pan_conversations_ads"("user_id", "pageId", "conversationId", "ad_clicks");
