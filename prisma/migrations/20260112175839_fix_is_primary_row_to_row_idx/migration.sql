/*
  Warnings:

  - You are about to drop the column `is_primary_row` on the `tts_order_full_report` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[user_id,order_id,row_idx]` on the table `tts_order_full_report` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."tts_order_full_report_user_id_order_id_sku_id_product_id_pa_key";

-- AlterTable
ALTER TABLE "tts_order_full_report" DROP COLUMN "is_primary_row",
ADD COLUMN     "row_idx" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "tts_order_full_report_user_id_order_id_row_idx_key" ON "tts_order_full_report"("user_id", "order_id", "row_idx");
