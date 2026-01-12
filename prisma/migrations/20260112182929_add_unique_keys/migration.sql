/*
  Warnings:

  - A unique constraint covering the columns `[user_id,statement_id,order_id,sku_id]` on the table `tts_transaction_by_order` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."tts_transaction_by_order_user_id_order_id_sku_id_key";

-- CreateIndex
CREATE UNIQUE INDEX "tts_transaction_by_order_user_id_statement_id_order_id_sku__key" ON "tts_transaction_by_order"("user_id", "statement_id", "order_id", "sku_id");
