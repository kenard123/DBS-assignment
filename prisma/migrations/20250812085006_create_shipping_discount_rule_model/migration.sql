-- CreateTable
CREATE TABLE "shipping_discount_rule" (
    "id" SERIAL NOT NULL,
    "trigger_type" TEXT NOT NULL,
    "trigger_value" DOUBLE PRECISION NOT NULL,
    "discount_type" TEXT NOT NULL,
    "discount_value" DOUBLE PRECISION NOT NULL,
    "shipping_method" TEXT,

    CONSTRAINT "shipping_discount_rule_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "shipping_discount_rule_trigger_type_idx" ON "shipping_discount_rule"("trigger_type");

-- CreateIndex
CREATE INDEX "shipping_discount_rule_shipping_method_idx" ON "shipping_discount_rule"("shipping_method");
