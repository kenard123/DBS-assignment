-- CreateTable
CREATE TABLE "discount_rule" (
    "id" SERIAL NOT NULL,
    "type" TEXT NOT NULL,
    "trigger_type" TEXT NOT NULL,
    "trigger_value" DOUBLE PRECISION NOT NULL,
    "discount_type" TEXT NOT NULL,
    "discount_value" DOUBLE PRECISION NOT NULL,
    "product_id" INTEGER,
    "product_type" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "discount_rule_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "discount_rule_type_active_idx" ON "discount_rule"("type", "active");

-- CreateIndex
CREATE INDEX "discount_rule_product_id_active_idx" ON "discount_rule"("product_id", "active");

-- CreateIndex
CREATE INDEX "discount_rule_product_type_active_idx" ON "discount_rule"("product_type", "active");

-- AddForeignKey
ALTER TABLE "discount_rule" ADD CONSTRAINT "discount_rule_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "product"("id") ON DELETE SET NULL ON UPDATE CASCADE;
