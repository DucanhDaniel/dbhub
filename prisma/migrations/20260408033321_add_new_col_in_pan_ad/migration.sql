/*
  Warnings:

  - A unique constraint covering the columns `[user_id,pageId,adName,adId]` on the table `pan_ads` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."pan_ads_user_id_pageId_adName_key";

-- AlterTable
ALTER TABLE "pan_ads" ADD COLUMN     "adId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "pan_ads_user_id_pageId_adName_adId_key" ON "pan_ads"("user_id", "pageId", "adName", "adId");
