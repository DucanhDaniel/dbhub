-- CreateTable
CREATE TABLE "tts_order_report" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "shop_name" TEXT,
    "order_id" TEXT,
    "order_status" TEXT,
    "order_type" TEXT,
    "is_cod" TEXT,
    "buyer_uid" TEXT,
    "buyer_name" TEXT,
    "buyer_message" TEXT,
    "cancel_reason" TEXT,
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
    "shipping_fee" DOUBLE PRECISION,
    "original_shipping_fee" DOUBLE PRECISION,
    "tax_amount" DOUBLE PRECISION,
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
    "recipient_name" TEXT,
    "recipient_phone" TEXT,
    "recipient_address" TEXT,
    "recipient_district" TEXT,
    "recipient_city" TEXT,
    "recipient_zipcode" TEXT,
    "total_items" INTEGER,
    "product_names" TEXT,
    "sku_names" TEXT,
    "quantities" TEXT,
    "seller_note" TEXT,
    "package_id" TEXT,

    CONSTRAINT "tts_order_report_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "tts_settlement_report" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "shop_name" TEXT,
    "settlement_id" TEXT,
    "payment_id" TEXT,
    "status" TEXT,
    "settlement_amount" DOUBLE PRECISION,
    "currency" TEXT,
    "revenue_amount" DOUBLE PRECISION,
    "fee_amount" DOUBLE PRECISION,
    "adjustment_amount" DOUBLE PRECISION,
    "net_sales_amount" DOUBLE PRECISION,
    "shipping_cost_amount" DOUBLE PRECISION,
    "statement_time" TIMESTAMP(3),
    "paid_time" TIMESTAMP(3),
    "created_time" TIMESTAMP(3),
    "bank_account_masked" TEXT,
    "bank_name" TEXT,

    CONSTRAINT "tts_settlement_report_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "tts_transaction_by_order" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "shop_name" TEXT,
    "order_id" TEXT,
    "order_create_time" TIMESTAMP(3),
    "order_update_time" TIMESTAMP(3),
    "currency" TEXT,
    "fee_tax_amount" DOUBLE PRECISION,
    "affiliate_commission" DOUBLE PRECISION,
    "platform_commission" DOUBLE PRECISION,
    "sfp_service_fee" DOUBLE PRECISION,
    "transaction_fee" DOUBLE PRECISION,
    "vat_amount" DOUBLE PRECISION,
    "product_name" TEXT,
    "quantity" INTEGER,
    "sku_id" TEXT,
    "sku_name" TEXT,
    "revenue_amount" DOUBLE PRECISION,
    "refund_subtotal_before_discount" DOUBLE PRECISION,
    "seller_discount" DOUBLE PRECISION,
    "refund_seller_discount" DOUBLE PRECISION,
    "subtotal_before_discount" DOUBLE PRECISION,
    "settlement_amount" DOUBLE PRECISION,
    "shipping_cost_amount" DOUBLE PRECISION,
    "actual_shipping_fee" DOUBLE PRECISION,
    "customer_paid_shipping" DOUBLE PRECISION,
    "return_shipping_fee" DOUBLE PRECISION,
    "shipping_fee_discount" DOUBLE PRECISION,
    "platform_shipping_discount" DOUBLE PRECISION,
    "seller_shipping_discount" DOUBLE PRECISION,
    "statement_id" TEXT,

    CONSTRAINT "tts_transaction_by_order_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "tts_price_detail" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "shop_name" TEXT,
    "order_id" TEXT,
    "currency" TEXT,
    "total_amount" DOUBLE PRECISION,
    "payment_amount" DOUBLE PRECISION,
    "net_price_amount" DOUBLE PRECISION,
    "sku_list_price" DOUBLE PRECISION,
    "sku_sale_price" DOUBLE PRECISION,
    "sub_total" DOUBLE PRECISION,
    "subtotal_deduction_seller" DOUBLE PRECISION,
    "subtotal_deduction_platform" DOUBLE PRECISION,
    "voucher_deduction_seller" DOUBLE PRECISION,
    "voucher_deduction_platform" DOUBLE PRECISION,
    "tax_amount" DOUBLE PRECISION,
    "subtotal_tax_amount" DOUBLE PRECISION,
    "original_shipping_fee" DOUBLE PRECISION,
    "shipping_fee" DOUBLE PRECISION,
    "shipping_seller_discount" DOUBLE PRECISION,
    "shipping_platform_discount" DOUBLE PRECISION,
    "shipping_platform_voucher_discount" DOUBLE PRECISION,

    CONSTRAINT "tts_price_detail_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "tts_transaction_by_statement" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "shop_name" TEXT,
    "statement_id" TEXT,
    "currency" TEXT,
    "adjustment_amount" DOUBLE PRECISION,
    "fee_tax_amount" DOUBLE PRECISION,
    "affiliate_ads_commission" DOUBLE PRECISION,
    "affiliate_commission" DOUBLE PRECISION,
    "affiliate_commission_before_pit" DOUBLE PRECISION,
    "affiliate_commission_deposit" DOUBLE PRECISION,
    "affiliate_commission_release" DOUBLE PRECISION,
    "affiliate_partner_commission" DOUBLE PRECISION,
    "bonus_cashback_fee" DOUBLE PRECISION,
    "cofunded_creator_bonus" DOUBLE PRECISION,
    "cofunded_promotion_fee" DOUBLE PRECISION,
    "credit_card_handling_fee" DOUBLE PRECISION,
    "dt_handling_fee" DOUBLE PRECISION,
    "dynamic_commission" DOUBLE PRECISION,
    "epr_pob_fee" DOUBLE PRECISION,
    "external_affiliate_fee" DOUBLE PRECISION,
    "fee_per_item_sold" DOUBLE PRECISION,
    "flash_sales_fee" DOUBLE PRECISION,
    "installation_service_fee" DOUBLE PRECISION,
    "live_specials_fee" DOUBLE PRECISION,
    "mall_service_fee" DOUBLE PRECISION,
    "platform_commission" DOUBLE PRECISION,
    "pre_order_fee" DOUBLE PRECISION,
    "referral_fee" DOUBLE PRECISION,
    "refund_admin_fee" DOUBLE PRECISION,
    "seller_paylater_fee" DOUBLE PRECISION,
    "sfp_service_fee" DOUBLE PRECISION,
    "shipping_guarantee_fee" DOUBLE PRECISION,
    "tap_shop_ads_commission" DOUBLE PRECISION,
    "transaction_fee" DOUBLE PRECISION,
    "tsp_commission" DOUBLE PRECISION,
    "vn_fix_infrastructure_fee" DOUBLE PRECISION,
    "voucher_xtra_fee" DOUBLE PRECISION,
    "anti_dumping_duty" DOUBLE PRECISION,
    "customs_clearance" DOUBLE PRECISION,
    "customs_duty" DOUBLE PRECISION,
    "excise_tax" DOUBLE PRECISION,
    "income_tax" DOUBLE PRECISION,
    "mfn_levy" DOUBLE PRECISION,
    "special_countervailing_duty" DOUBLE PRECISION,
    "vat" DOUBLE PRECISION,
    "vcs_charge" DOUBLE PRECISION,
    "wht" DOUBLE PRECISION,
    "refund_admin_fee_return" DOUBLE PRECISION,
    "reverse_seller_paylater_fee" DOUBLE PRECISION,
    "reverse_shipping_fee" DOUBLE PRECISION,
    "revenue_amount" DOUBLE PRECISION,
    "cod_settlement" DOUBLE PRECISION,
    "customer_payment" DOUBLE PRECISION,
    "reverse_customer_payment" DOUBLE PRECISION,
    "actual_shipping_fee" DOUBLE PRECISION,
    "customer_paid_shipping_fee" DOUBLE PRECISION,
    "platform_shipping_discount" DOUBLE PRECISION,
    "reverse_actual_shipping_fee" DOUBLE PRECISION,
    "reverse_customer_paid_shipping_fee" DOUBLE PRECISION,
    "seller_shipping_discount" DOUBLE PRECISION,
    "shipping_cost_amount" DOUBLE PRECISION,
    "settlement_amount" DOUBLE PRECISION,
    "order_id" TEXT,
    "order_create_time" TIMESTAMP(3),
    "sku_id" TEXT,
    "transaction_id" TEXT,
    "transaction_time" TIMESTAMP(3),
    "transaction_type" TEXT,

    CONSTRAINT "tts_transaction_by_statement_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "tts_shop_performance" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "shop_name" TEXT,
    "start_date" TIMESTAMP(3),
    "end_date" TIMESTAMP(3),
    "gmv_amount" DOUBLE PRECISION,
    "gmv_currency" TEXT,
    "refund_amount" DOUBLE PRECISION,
    "avg_order_value" DOUBLE PRECISION,
    "orders" INTEGER,
    "sku_orders" INTEGER,
    "units_sold" INTEGER,
    "buyers" INTEGER,
    "cancellations_and_returns" INTEGER,
    "product_impressions" INTEGER,
    "product_page_views" INTEGER,
    "avg_product_page_visitors" INTEGER,

    CONSTRAINT "tts_shop_performance_pkey" PRIMARY KEY ("pkId")
);

-- CreateTable
CREATE TABLE "tts_product_performance" (
    "pkId" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "shop_name" TEXT,
    "product_name" TEXT,
    "product_id" TEXT,
    "sku_ids" TEXT,
    "start_date" TIMESTAMP(3),
    "end_date" TIMESTAMP(3),
    "gmv_amount" DOUBLE PRECISION,
    "gmv_currency" TEXT,
    "orders" INTEGER,
    "units_sold" INTEGER,
    "impressions" INTEGER,
    "page_views" INTEGER,
    "avg_page_visitors" INTEGER,
    "click_through_rate" DOUBLE PRECISION,
    "gmv_live" DOUBLE PRECISION,
    "units_sold_live" INTEGER,
    "impressions_live" INTEGER,
    "page_views_live" INTEGER,
    "ctr_live" DOUBLE PRECISION,
    "gmv_video" DOUBLE PRECISION,
    "units_sold_video" INTEGER,
    "impressions_video" INTEGER,
    "page_views_video" INTEGER,
    "ctr_video" DOUBLE PRECISION,
    "gmv_shopping_center" DOUBLE PRECISION,
    "units_sold_shopping_center" INTEGER,
    "impressions_shopping_center" INTEGER,
    "page_views_shopping_center" INTEGER,
    "ctr_shopping_center" DOUBLE PRECISION,

    CONSTRAINT "tts_product_performance_pkey" PRIMARY KEY ("pkId")
);

-- CreateIndex
CREATE INDEX "tts_order_report_user_id_idx" ON "tts_order_report"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "tts_order_report_user_id_order_id_key" ON "tts_order_report"("user_id", "order_id");

-- CreateIndex
CREATE INDEX "tts_settlement_report_user_id_idx" ON "tts_settlement_report"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "tts_settlement_report_user_id_settlement_id_key" ON "tts_settlement_report"("user_id", "settlement_id");

-- CreateIndex
CREATE INDEX "tts_transaction_by_order_user_id_idx" ON "tts_transaction_by_order"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "tts_transaction_by_order_user_id_order_id_sku_id_key" ON "tts_transaction_by_order"("user_id", "order_id", "sku_id");

-- CreateIndex
CREATE INDEX "tts_price_detail_user_id_idx" ON "tts_price_detail"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "tts_price_detail_user_id_order_id_key" ON "tts_price_detail"("user_id", "order_id");

-- CreateIndex
CREATE INDEX "tts_transaction_by_statement_user_id_idx" ON "tts_transaction_by_statement"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "tts_transaction_by_statement_user_id_statement_id_transacti_key" ON "tts_transaction_by_statement"("user_id", "statement_id", "transaction_id", "order_id", "sku_id");

-- CreateIndex
CREATE INDEX "tts_shop_performance_user_id_idx" ON "tts_shop_performance"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "tts_shop_performance_user_id_shop_name_start_date_end_date_key" ON "tts_shop_performance"("user_id", "shop_name", "start_date", "end_date");

-- CreateIndex
CREATE INDEX "tts_product_performance_user_id_idx" ON "tts_product_performance"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "tts_product_performance_user_id_product_id_start_date_end_d_key" ON "tts_product_performance"("user_id", "product_id", "start_date", "end_date");
