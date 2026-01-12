/*
  Warnings:

  - A unique constraint covering the columns `[user_id,statement_id,transaction_id,order_id]` on the table `tts_transaction_by_statement` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."tts_transaction_by_statement_user_id_statement_id_transacti_key";

-- CreateIndex
CREATE UNIQUE INDEX "tts_transaction_by_statement_user_id_statement_id_transacti_key" ON "tts_transaction_by_statement"("user_id", "statement_id", "transaction_id", "order_id");
