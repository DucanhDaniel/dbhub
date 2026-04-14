/*
  Warnings:

  - A unique constraint covering the columns `[user_id,advertiser_id,store_id,campaign_id,start_date,end_date,item_group_id,item_id,stat_time_day]` on the table `gmv_creative_detail_report` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."gmv_creative_detail_report_user_id_advertiser_id_store_id_c_key";

-- AlterTable
ALTER TABLE "gmv_creative_detail_report" ADD COLUMN     "stat_time_day" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "gmv_creative_detail_report_user_id_advertiser_id_store_id_c_key" ON "gmv_creative_detail_report"("user_id", "advertiser_id", "store_id", "campaign_id", "start_date", "end_date", "item_group_id", "item_id", "stat_time_day");
