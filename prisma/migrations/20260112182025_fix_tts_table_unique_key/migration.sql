/*
  Warnings:

  - A unique constraint covering the columns `[user_id,order_id,row_idx]` on the table `tts_order_item_report` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."tts_order_item_report_user_id_order_id_seller_sku_key";

-- AlterTable
ALTER TABLE "tts_order_item_report" ADD COLUMN     "row_idx" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "tts_order_item_report_user_id_order_id_row_idx_key" ON "tts_order_item_report"("user_id", "order_id", "row_idx");
