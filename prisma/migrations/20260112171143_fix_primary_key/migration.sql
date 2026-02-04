/*
  Warnings:

  - A unique constraint covering the columns `[user_id,order_id,sku_id,product_id,package_id]` on the table `tts_order_full_report` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."tts_order_full_report_user_id_order_id_sku_id_product_id_key";

-- CreateIndex
CREATE UNIQUE INDEX "tts_order_full_report_user_id_order_id_sku_id_product_id_pa_key" ON "tts_order_full_report"("user_id", "order_id", "sku_id", "product_id", "package_id");
