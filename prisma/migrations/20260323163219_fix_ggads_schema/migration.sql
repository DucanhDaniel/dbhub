/*
  Warnings:

  - A unique constraint covering the columns `[user_id,account_id,campaign_id,adgroup_id,product_item_id,date,product_title,product_brand,product_type_l1]` on the table `gga_shopping_product_report` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."gga_shopping_product_report_user_id_account_id_campaign_id__key";

-- CreateIndex
CREATE UNIQUE INDEX "gga_shopping_product_report_user_id_account_id_campaign_id__key" ON "gga_shopping_product_report"("user_id", "account_id", "campaign_id", "adgroup_id", "product_item_id", "date", "product_title", "product_brand", "product_type_l1");
