const { PrismaClient, Prisma } = require('@prisma/client');

const prisma = new PrismaClient();

module.exports.getDiscounts = function(memberId, selectedShippingMethod) {
  // Return a Promise
  return prisma.cart.findFirst({
    where: { memberId },
    include: { cartItem: { include: { product: true } } } // include product info for discounts
  })
  .then(cart => {
    if (!cart || cart.cartItem.length === 0) {
      return {
        productDiscounts: {
          totalQuantity: 0,
          totalPrice: 0,
          discountAmount: 0,
          subtotalAfterProductDiscounts: 0,
          appliedDiscounts: []
        },
        shippingDiscounts: {
          shippingFee: 0,
          discountAmount: 0
        },
        totalPriceAfterDiscount: 0
      };
    }

    // Calculate totals
    let totalQuantity = 0;
    let totalPrice = 0;
    cart.cartItem.forEach(item => {
      const quantity = Number(item.quantity);
      totalQuantity += quantity;
      totalPrice += quantity * item.product.unitPrice;
    });

    // Fetch discount rules
    return prisma.discountRule.findMany({ where: { active: true } })
      .then(discountRules => prisma.shippingDiscountRule.findMany()
          .then(shippingRules => {
            let discountAmount = 0;
            const appliedDiscounts = [];

            // Apply product discounts
            cart.cartItem.forEach(item => {
              discountRules.forEach(rule => {
                if (rule.type !== 'product' || !rule.active) return;

                if (rule.triggerType === 'product_qty' && rule.productId === item.productId && item.quantity >= rule.triggerValue) {
                  const discount = (rule.discountValue / 100) * item.product.unitPrice * item.quantity;
                  discountAmount += discount;
                  appliedDiscounts.push({
                    ruleId: rule.id,
                    description: `Product quantity discount (${rule.discountValue}%) on ${item.product.name}`,
                    discountValue: discount
                  });
                }
                if (rule.triggerType === 'product_type' && rule.productType === item.product.productType) {
                  const discount = (rule.discountValue / 100) * item.product.unitPrice * item.quantity;
                  discountAmount += discount;
                  appliedDiscounts.push({
                    ruleId: rule.id,
                    description: `Product type discount (${rule.discountValue}%) on ${item.product.productType}`,
                    discountValue: discount
                  });
                }
              });
            });

            // Cart total discounts
            discountRules.forEach(rule => {
              if (rule.type === 'product' && rule.triggerType === 'cart_total' && rule.active) {
                if (totalPrice >= rule.triggerValue) {
                  const subtotalAfterProductDiscounts = totalPrice - discountAmount;
                  const discount = (rule.discountValue / 100) * subtotalAfterProductDiscounts;
                  discountAmount += discount;
                  appliedDiscounts.push({
                    ruleId: rule.id,
                    description: `Cart total discount (${rule.discountValue}%)`,
                    discountValue: discount
                  });
                }
              }
            });

            discountAmount = Math.min(discountAmount, totalPrice);
            const subtotalAfterProductDiscounts = totalPrice - discountAmount;

            // Shipping discount
            const shippingFees = { standard: 3, express: 8, pickup: 0 };
            const shippingFee = shippingFees[selectedShippingMethod] || 0;

            let bestShippingDiscount = { percentage: 0, discountAmount: 0, rule: null };
            shippingRules.forEach(rule => {
              let discountForRule = 0;
              if (rule.triggerType === 'cart_total' && subtotalAfterProductDiscounts >= rule.triggerValue) {
                if (!rule.shippingMethod || rule.shippingMethod === selectedShippingMethod) {
                  discountForRule = (rule.discountValue / 100) * shippingFee;
                  if (rule.discountValue > bestShippingDiscount.percentage) {
                    bestShippingDiscount = { percentage: rule.discountValue, discountAmount: discountForRule, rule };
                  }
                }
              } else if (rule.triggerType === 'shipping_method' && rule.shippingMethod === selectedShippingMethod) {
                discountForRule = (rule.discountValue / 100) * shippingFee;
                if (rule.discountValue > bestShippingDiscount.percentage) {
                  bestShippingDiscount = { percentage: rule.discountValue, discountAmount: discountForRule, rule };
                }
              }
            });

            const shippingDiscountAmount = bestShippingDiscount.discountAmount;

            if (bestShippingDiscount.rule) {
              appliedDiscounts.push({
                ruleId: bestShippingDiscount.rule.id,
                description: `Shipping discount (${bestShippingDiscount.percentage}%)`,
                discountValue: shippingDiscountAmount
              });
            }

            const totalPriceAfterDiscount = subtotalAfterProductDiscounts + shippingFee - shippingDiscountAmount;

            return {
              productDiscounts: { totalQuantity, totalPrice, discountAmount, subtotalAfterProductDiscounts, appliedDiscounts },
              shippingDiscounts: { shippingFee, discountAmount: shippingDiscountAmount },
              totalPriceAfterDiscount
            };
          }));
  });
};

module.exports.getAllDiscounts = async function getAllDiscounts() {
    const discounts = await prisma.discountRule.findMany({
        include: { product: { select: { name: true } } },
        orderBy: { id: 'asc' }
    });

    if (!discounts || discounts.length === 0) {
        throw new Error("No discounts found");
    }
    return discounts;
};

module.exports.createDiscount = async function createDiscount(data) {
if (
    data.type == null || 
    data.triggerType == null || 
    data.triggerValue == null || 
    data.discountType == null || 
    data.discountValue == null
) {
    throw new Error("Missing required discount fields");
}


    const result = await prisma.discountRule.create({
        data: {
            type: data.type,
            triggerType: data.triggerType,
            triggerValue: Number(data.triggerValue),
            discountType: data.discountType,
            discountValue: Number(data.discountValue),
            productId: data.productId ? Number(data.productId) : null,
            productType: data.productType || null,
            active: data.active !== undefined ? Boolean(data.active) : true
        }
    });

    return result;
};

module.exports.deleteById = async function deleteById(id) {
    try {
        return await prisma.discountRule.delete({
            where: { id: parseInt(id, 10) }
        });
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
            throw new Error(`Discount ${id} not found`);
        }
        throw error;
    }
};

module.exports.updateById = async function updateById(id, updates) {
    try {
        const data = {};
        if (updates.type !== undefined) data.type = updates.type;
        if (updates.triggerType !== undefined) data.triggerType = updates.triggerType;
        if (updates.triggerValue !== undefined) data.triggerValue = Number(updates.triggerValue);
        if (updates.discountType !== undefined) data.discountType = updates.discountType;
        if (updates.discountValue !== undefined) data.discountValue = Number(updates.discountValue);
        if (updates.productId !== undefined) data.productId = updates.productId ? Number(updates.productId) : null;
        if (updates.productType !== undefined) data.productType = updates.productType;
        if (updates.active !== undefined) data.active = Boolean(updates.active);

        return await prisma.discountRule.update({
            where: { id: parseInt(id, 10) },
            data
        });
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
            throw new Error(`Discount ${id} not found`);
        }
        throw error;
    }
};
