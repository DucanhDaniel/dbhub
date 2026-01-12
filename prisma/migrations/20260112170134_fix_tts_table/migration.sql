/*
  Warnings:

  - You are about to drop the column `auto_cancel_time` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `buyer_message` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `buyer_name` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `cancel_reason` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `cancel_sla_time` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `cancelled_time` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `currency` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `delivery_option` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `delivery_sla_time` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `delivery_type` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `fulfillment_type` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `insurance_fee` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `is_cod` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `order_original_price` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `order_status` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `original_shipping_fee` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `package_id` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `product_names` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `product_tax` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `quantities` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `recipient_address` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `recipient_city` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `recipient_district` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `recipient_name` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `recipient_phone` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `recipient_zipcode` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `rts_sla_time` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `rts_time` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `seller_note` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `shipping_platform_discount` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `shipping_provider` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `shipping_seller_discount` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `shipping_tax` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `shop_name` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `sku_names` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `sub_total` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `tax_amount` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `total_items` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `tracking_number` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `tts_sla_time` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `updated_time` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `warehouse_id` on the `tts_order_report` table. All the data in the column will be lost.
  - You are about to drop the column `subtotal_deduction_platform` on the `tts_price_detail` table. All the data in the column will be lost.
  - You are about to drop the column `subtotal_deduction_seller` on the `tts_price_detail` table. All the data in the column will be lost.
  - You are about to drop the column `sku_ids` on the `tts_product_performance` table. All the data in the column will be lost.
  - You are about to drop the column `cancellations_and_returns` on the `tts_shop_performance` table. All the data in the column will be lost.
  - You are about to drop the column `platform_shipping_discount` on the `tts_transaction_by_order` table. All the data in the column will be lost.
  - You are about to drop the column `refund_subtotal_before_discount` on the `tts_transaction_by_order` table. All the data in the column will be lost.
  - You are about to drop the column `seller_shipping_discount` on the `tts_transaction_by_order` table. All the data in the column will be lost.
  - You are about to drop the column `subtotal_before_discount` on the `tts_transaction_by_order` table. All the data in the column will be lost.
  - You are about to drop the column `affiliate_ads_commission` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `affiliate_commission_before_pit` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `affiliate_commission_deposit` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `affiliate_commission_release` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `affiliate_partner_commission` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `cod_settlement` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `customer_paid_shipping_fee` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `customer_payment` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `excise_tax` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `income_tax` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `mfn_levy` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `platform_shipping_discount` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `refund_admin_fee_return` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `reverse_actual_shipping_fee` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `reverse_customer_paid_shipping_fee` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `reverse_customer_payment` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `reverse_seller_paylater_fee` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `reverse_shipping_fee` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `seller_shipping_discount` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `special_countervailing_duty` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `tap_shop_ads_commission` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `vat` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `vcs_charge` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the column `wht` on the `tts_transaction_by_statement` table. All the data in the column will be lost.
  - You are about to drop the `tts_settlement_report` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[user_id,product_id,sku_id,start_date,end_date]` on the table `tts_product_performance` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."tts_product_performance_user_id_product_id_start_date_end_d_key";

-- AlterTable
ALTER TABLE "tts_order_report" DROP COLUMN "auto_cancel_time",
DROP COLUMN "buyer_message",
DROP COLUMN "buyer_name",
DROP COLUMN "cancel_reason",
DROP COLUMN "cancel_sla_time",
DROP COLUMN "cancelled_time",
DROP COLUMN "currency",
DROP COLUMN "delivery_option",
DROP COLUMN "delivery_sla_time",
DROP COLUMN "delivery_type",
DROP COLUMN "fulfillment_type",
DROP COLUMN "insurance_fee",
DROP COLUMN "is_cod",
DROP COLUMN "order_original_price",
DROP COLUMN "order_status",
DROP COLUMN "original_shipping_fee",
DROP COLUMN "package_id",
DROP COLUMN "product_names",
DROP COLUMN "product_tax",
DROP COLUMN "quantities",
DROP COLUMN "recipient_address",
DROP COLUMN "recipient_city",
DROP COLUMN "recipient_district",
DROP COLUMN "recipient_name",
DROP COLUMN "recipient_phone",
DROP COLUMN "recipient_zipcode",
DROP COLUMN "rts_sla_time",
DROP COLUMN "rts_time",
DROP COLUMN "seller_note",
DROP COLUMN "shipping_platform_discount",
DROP COLUMN "shipping_provider",
DROP COLUMN "shipping_seller_discount",
DROP COLUMN "shipping_tax",
DROP COLUMN "shop_name",
DROP COLUMN "sku_names",
DROP COLUMN "sub_total",
DROP COLUMN "tax_amount",
DROP COLUMN "total_items",
DROP COLUMN "tracking_number",
DROP COLUMN "tts_sla_time",
DROP COLUMN "updated_time",
DROP COLUMN "warehouse_id",
ADD COLUMN     "item_summary" TEXT,
ADD COLUMN     "product_original_price" DOUBLE PRECISION,
ADD COLUMN     "status" TEXT;

-- AlterTable
ALTER TABLE "tts_price_detail" DROP COLUMN "subtotal_deduction_platform",
DROP COLUMN "subtotal_deduction_seller",
ADD COLUMN     "cod_fee" DOUBLE PRECISION,
ADD COLUMN     "cod_fee_net_amount" DOUBLE PRECISION,
ADD COLUMN     "gift_net_price" DOUBLE PRECISION,
ADD COLUMN     "gift_original_price" DOUBLE PRECISION,
ADD COLUMN     "platform_discount_subtotal" DOUBLE PRECISION,
ADD COLUMN     "seller_discount_subtotal" DOUBLE PRECISION,
ADD COLUMN     "tax_rate" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "tts_product_performance" DROP COLUMN "sku_ids",
ADD COLUMN     "sku_id" TEXT;

-- AlterTable
ALTER TABLE "tts_shop_performance" DROP COLUMN "cancellations_and_returns",
ADD COLUMN     "cancellations_returns" INTEGER;

-- AlterTable
ALTER TABLE "tts_transaction_by_order" DROP COLUMN "platform_shipping_discount",
DROP COLUMN "refund_subtotal_before_discount",
DROP COLUMN "seller_shipping_discount",
DROP COLUMN "subtotal_before_discount",
ADD COLUMN     "commission_adjustment" DOUBLE PRECISION,
ADD COLUMN     "free_shipping_fee" DOUBLE PRECISION,
ADD COLUMN     "platform_shipping_disc" DOUBLE PRECISION,
ADD COLUMN     "refund_subtotal_before_disc" DOUBLE PRECISION,
ADD COLUMN     "seller_shipping_disc" DOUBLE PRECISION,
ADD COLUMN     "subtotal_before_disc" DOUBLE PRECISION,
ADD COLUMN     "wht_amount" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "tts_transaction_by_statement" DROP COLUMN "affiliate_ads_commission",
DROP COLUMN "affiliate_commission_before_pit",
DROP COLUMN "affiliate_commission_deposit",
DROP COLUMN "affiliate_commission_release",
DROP COLUMN "affiliate_partner_commission",
DROP COLUMN "cod_settlement",
DROP COLUMN "customer_paid_shipping_fee",
DROP COLUMN "customer_payment",
DROP COLUMN "excise_tax",
DROP COLUMN "income_tax",
DROP COLUMN "mfn_levy",
DROP COLUMN "platform_shipping_discount",
DROP COLUMN "refund_admin_fee_return",
DROP COLUMN "reverse_actual_shipping_fee",
DROP COLUMN "reverse_customer_paid_shipping_fee",
DROP COLUMN "reverse_customer_payment",
DROP COLUMN "reverse_seller_paylater_fee",
DROP COLUMN "reverse_shipping_fee",
DROP COLUMN "seller_shipping_discount",
DROP COLUMN "special_countervailing_duty",
DROP COLUMN "tap_shop_ads_commission",
DROP COLUMN "vat",
DROP COLUMN "vcs_charge",
DROP COLUMN "wht",
ADD COLUMN     "affiliate_ads_com" DOUBLE PRECISION,
ADD COLUMN     "affiliate_com_before_pit" DOUBLE PRECISION,
ADD COLUMN     "affiliate_com_deposit" DOUBLE PRECISION,
ADD COLUMN     "affiliate_com_release" DOUBLE PRECISION,
ADD COLUMN     "affiliate_partner_com" DOUBLE PRECISION,
ADD COLUMN     "campaign_resource_fee" DOUBLE PRECISION,
ADD COLUMN     "cod_service_fee" DOUBLE PRECISION,
ADD COLUMN     "customer_paid_shipping" DOUBLE PRECISION,
ADD COLUMN     "exchange_shipping_fee" DOUBLE PRECISION,
ADD COLUMN     "failed_delivery_subsidy" DOUBLE PRECISION,
ADD COLUMN     "free_return_subsidy" DOUBLE PRECISION,
ADD COLUMN     "free_shipping_fee" DOUBLE PRECISION,
ADD COLUMN     "gst_amount" DOUBLE PRECISION,
ADD COLUMN     "import_vat" DOUBLE PRECISION,
ADD COLUMN     "isr_amount" DOUBLE PRECISION,
ADD COLUMN     "iva_amount" DOUBLE PRECISION,
ADD COLUMN     "local_vat" DOUBLE PRECISION,
ADD COLUMN     "pit_amount" DOUBLE PRECISION,
ADD COLUMN     "refund_cod_service_fee" DOUBLE PRECISION,
ADD COLUMN     "refund_subtotal_before_disc" DOUBLE PRECISION,
ADD COLUMN     "replacement_shipping_fee" DOUBLE PRECISION,
ADD COLUMN     "return_shipping_fee" DOUBLE PRECISION,
ADD COLUMN     "return_shipping_label_fee" DOUBLE PRECISION,
ADD COLUMN     "return_shipping_paid_by_buyer" DOUBLE PRECISION,
ADD COLUMN     "seller_discount" DOUBLE PRECISION,
ADD COLUMN     "seller_discount_refund" DOUBLE PRECISION,
ADD COLUMN     "seller_self_shipping_fee" DOUBLE PRECISION,
ADD COLUMN     "shipping_fee_discount" DOUBLE PRECISION,
ADD COLUMN     "shipping_insurance_fee" DOUBLE PRECISION,
ADD COLUMN     "signature_confirmation_fee" DOUBLE PRECISION,
ADD COLUMN     "sst_amount" DOUBLE PRECISION,
ADD COLUMN     "subtotal_before_disc" DOUBLE PRECISION,
ADD COLUMN     "tap_shop_ads_com" DOUBLE PRECISION,
ADD COLUMN     "vat_amount" DOUBLE PRECISION;

-- DropTable
DROP TABLE "public"."tts_settlement_report";

-- CreateTable
CREATE TABLE "tts_order_full_report" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "is_primary_row" BOOLEAN,
    "order_id" TEXT,
    "order_status" TEXT,
    "order_type" TEXT,
    "shop_name" TEXT,
    "created_time" TIMESTAMP(3),
    "paid_time" TIMESTAMP(3),
    "rts_time" TIMESTAMP(3),
    "shipped_time" TIMESTAMP(3),
    "delivered_time" TIMESTAMP(3),
    "completed_time" TIMESTAMP(3),
    "cancelled_time" TIMESTAMP(3),
    "updated_time" TIMESTAMP(3),
    "rts_sla_time" TIMESTAMP(3),
    "tts_sla_time" TIMESTAMP(3),
    "delivery_sla_time" TIMESTAMP(3),
    "cancel_sla_time" TIMESTAMP(3),
    "auto_cancel_time" TIMESTAMP(3),
    "currency" TEXT,
    "total_amount" DOUBLE PRECISION,
    "sub_total" DOUBLE PRECISION,
    "order_original_price" DOUBLE PRECISION,
    "payment_method" TEXT,
    "is_cod" BOOLEAN,
    "shipping_fee" DOUBLE PRECISION,
    "original_shipping_fee" DOUBLE PRECISION,
    "tax_amount" DOUBLE PRECISION,
    "product_tax" DOUBLE PRECISION,
    "shipping_tax" DOUBLE PRECISION,
    "small_order_fee" DOUBLE PRECISION,
    "retail_delivery_fee" DOUBLE PRECISION,
    "insurance_fee" DOUBLE PRECISION,
    "seller_discount" DOUBLE PRECISION,
    "platform_discount" DOUBLE PRECISION,
    "shipping_seller_discount" DOUBLE PRECISION,
    "shipping_platform_discount" DOUBLE PRECISION,
    "fulfillment_type" TEXT,
    "delivery_type" TEXT,
    "delivery_option" TEXT,
    "shipping_provider" TEXT,
    "tracking_number" TEXT,
    "warehouse_id" TEXT,
    "buyer_uid" TEXT,
    "buyer_name" TEXT,
    "buyer_message" TEXT,
    "recipient_name" TEXT,
    "recipient_phone" TEXT,
    "full_address" TEXT,
    "postal_code" TEXT,
    "region_state" TEXT,
    "city_town" TEXT,
    "district" TEXT,
    "product_name" TEXT,
    "sku_name" TEXT,
    "seller_sku" TEXT,
    "quantity" INTEGER,
    "item_status" TEXT,
    "item_sale_price" DOUBLE PRECISION,
    "item_original_price" DOUBLE PRECISION,
    "item_platform_disc" DOUBLE PRECISION,
    "item_seller_disc" DOUBLE PRECISION,
    "product_id" TEXT,
    "sku_id" TEXT,
    "package_id" TEXT,
    "package_status" TEXT,
    "item_cancel_reason" TEXT,
    "sku_image" TEXT,

    CONSTRAINT "tts_order_full_report_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "tts_order_item_report" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "product_name" TEXT,
    "sku_name" TEXT,
    "seller_sku" TEXT,
    "quantity" INTEGER,
    "item_sale_price" DOUBLE PRECISION,
    "item_status" TEXT,
    "order_id" TEXT,
    "status" TEXT,
    "created_time" TIMESTAMP(3),
    "total_amount" DOUBLE PRECISION,

    CONSTRAINT "tts_order_item_report_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "tts_finance_settlement" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "settlement_id" TEXT,
    "payment_id" TEXT,
    "status" TEXT,
    "shop_name" TEXT,
    "statement_time" TIMESTAMP(3),
    "paid_time" TIMESTAMP(3),
    "settlement_amount" DOUBLE PRECISION,
    "currency" TEXT,
    "revenue_amount" DOUBLE PRECISION,
    "fee_amount" DOUBLE PRECISION,
    "adjustment_amount" DOUBLE PRECISION,
    "shipping_cost_amount" DOUBLE PRECISION,
    "net_sales_amount" DOUBLE PRECISION,
    "bank_account_masked" TEXT,
    "bank_name" TEXT,

    CONSTRAINT "tts_finance_settlement_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "tts_transaction_aggregate" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "order_id" TEXT,
    "shop_name" TEXT,
    "revenue_settled" DOUBLE PRECISION,
    "settlement_amount" DOUBLE PRECISION,
    "platform_commission" DOUBLE PRECISION,
    "transaction_fee" DOUBLE PRECISION,
    "affiliate_commission" DOUBLE PRECISION,
    "sfp_service_fee" DOUBLE PRECISION,
    "shipping_fee_deduction" DOUBLE PRECISION,
    "other_fees" DOUBLE PRECISION,
    "transaction_types_found" TEXT,

    CONSTRAINT "tts_transaction_aggregate_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "tts_affiliate_order" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "order_id" TEXT,
    "order_status" TEXT,
    "order_type" TEXT,
    "create_time" TIMESTAMP(3),
    "delivery_time" TIMESTAMP(3),
    "shop_name" TEXT,
    "sku_id" TEXT,
    "product_id" TEXT,
    "quantity" INTEGER,
    "price_amount" DOUBLE PRECISION,
    "currency" TEXT,
    "content_type" TEXT,
    "content_id" TEXT,
    "commission_model" TEXT,
    "tier_setting" TEXT,
    "commission_rate" DOUBLE PRECISION,
    "shop_ads_rate" DOUBLE PRECISION,
    "est_commission_base" DOUBLE PRECISION,
    "est_paid_shop_ads_com" DOUBLE PRECISION,
    "est_paid_commission" DOUBLE PRECISION,
    "est_creator_bonus" DOUBLE PRECISION,
    "actual_commission_base" DOUBLE PRECISION,
    "actual_paid_shop_ads_com" DOUBLE PRECISION,
    "actual_paid_commission" DOUBLE PRECISION,
    "actual_creator_bonus" DOUBLE PRECISION,
    "creator_username" TEXT,
    "campaign_id" TEXT,
    "open_collab_id" TEXT,
    "target_collab_id" TEXT,
    "refunded_quantity" INTEGER,
    "returned_quantity" INTEGER,

    CONSTRAINT "tts_affiliate_order_pkey" PRIMARY KEY ("pkId")
);

-- CreateIndex
CREATE INDEX "tts_order_full_report_user_id_idx" ON "tts_order_full_report"("user_id");

-- CreateIndex
CREATE INDEX "tts_order_full_report_order_id_idx" ON "tts_order_full_report"("order_id");

-- CreateIndex
CREATE UNIQUE INDEX "tts_order_full_report_user_id_order_id_sku_id_key" ON "tts_order_full_report"("user_id", "order_id", "sku_id");

-- CreateIndex
CREATE INDEX "tts_order_item_report_user_id_idx" ON "tts_order_item_report"("user_id");

-- CreateIndex
CREATE INDEX "tts_order_item_report_order_id_idx" ON "tts_order_item_report"("order_id");

-- CreateIndex
CREATE UNIQUE INDEX "tts_order_item_report_user_id_order_id_seller_sku_key" ON "tts_order_item_report"("user_id", "order_id", "seller_sku");

-- CreateIndex
CREATE INDEX "tts_finance_settlement_user_id_idx" ON "tts_finance_settlement"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "tts_finance_settlement_user_id_settlement_id_key" ON "tts_finance_settlement"("user_id", "settlement_id");

-- CreateIndex
CREATE INDEX "tts_transaction_aggregate_user_id_idx" ON "tts_transaction_aggregate"("user_id");

-- CreateIndex
CREATE INDEX "tts_transaction_aggregate_order_id_idx" ON "tts_transaction_aggregate"("order_id");

-- CreateIndex
CREATE UNIQUE INDEX "tts_transaction_aggregate_user_id_order_id_key" ON "tts_transaction_aggregate"("user_id", "order_id");

-- CreateIndex
CREATE INDEX "tts_affiliate_order_user_id_idx" ON "tts_affiliate_order"("user_id");

-- CreateIndex
CREATE INDEX "tts_affiliate_order_order_id_idx" ON "tts_affiliate_order"("order_id");

-- CreateIndex
CREATE INDEX "tts_affiliate_order_campaign_id_idx" ON "tts_affiliate_order"("campaign_id");

-- CreateIndex
CREATE UNIQUE INDEX "tts_affiliate_order_user_id_order_id_sku_id_content_id_key" ON "tts_affiliate_order"("user_id", "order_id", "sku_id", "content_id");

-- CreateIndex
CREATE INDEX "tts_order_report_order_id_idx" ON "tts_order_report"("order_id");

-- CreateIndex
CREATE INDEX "tts_price_detail_order_id_idx" ON "tts_price_detail"("order_id");

-- CreateIndex
CREATE INDEX "tts_product_performance_product_id_idx" ON "tts_product_performance"("product_id");

-- CreateIndex
CREATE UNIQUE INDEX "tts_product_performance_user_id_product_id_sku_id_start_dat_key" ON "tts_product_performance"("user_id", "product_id", "sku_id", "start_date", "end_date");

-- CreateIndex
CREATE INDEX "tts_transaction_by_order_order_id_idx" ON "tts_transaction_by_order"("order_id");

-- CreateIndex
CREATE INDEX "tts_transaction_by_order_statement_id_idx" ON "tts_transaction_by_order"("statement_id");

-- CreateIndex
CREATE INDEX "tts_transaction_by_statement_statement_id_idx" ON "tts_transaction_by_statement"("statement_id");

-- CreateIndex
CREATE INDEX "tts_transaction_by_statement_order_id_idx" ON "tts_transaction_by_statement"("order_id");
