/* eslint-disable no-restricted-syntax */
const { PrismaClient, Prisma } = require('@prisma/client');

const prisma = new PrismaClient();

module.exports.createCartItems = async function createCartItems(memberId, productId, quantity) {
  if (!memberId || !productId) {
    return Promise.reject(new Error('Member ID and Product ID are required'));
  }
  if (quantity <= 0) {
    return Promise.reject(new Error('Quantity must be greater than 0'));
  }

  // Find existing cart for the member
  let cart = await prisma.cart.findFirst({ where: { memberId } });
  if (!cart) {
    cart = await prisma.cart.create({ data: { memberId } });
  }

  // Check if cartItem for this product already exists
  const existingCartItem = await prisma.cartItem.findFirst({
    where: {
      cartId: cart.id,
      productId: Number(productId) 
    }
  });

  let result;
  if (existingCartItem) {
    // Update existing cartItem quantity
    result = await prisma.cartItem.update({
      where: { id: existingCartItem.id },
      data: { quantity: Number(existingCartItem.quantity) + Number(quantity) }
    });
  } else {
    // Create new cartItem
    result = await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId: Number(productId),
        quantity: Number(quantity) 
      }
    });
  }

  // Update cart.updatedAt
  await prisma.cart.update({
    where: { id: cart.id },
    data: { updatedAt: new Date() }
  });

  return result;
};

module.exports.getCartItems = async function getCartItems(memberId) {
  console.log("Fetching cart for memberId:", memberId);
  const cart = await prisma.cart.findFirst({
    where: { memberId: Number(memberId) },
    include: {
      cartItem: {
        include: {
          product: {
            select: {
              description: true,
              country: true,
              unitPrice: true,
              name: true,
              productType: true,
            }
          }
        }
      }
    }
  });

  if (!cart) throw new Error('No cart found for member');
  if (!cart.cartItem || cart.cartItem.length === 0) throw new Error('Cart is empty');

  return cart.cartItem.map(item => {
    const subTotal = Number(item.product.unitPrice) * Number(item.quantity);
    return {
      cart_item_id: item.id,
      product_id: item.productId,
      product_name: item.product.name,
      description: item.product.description,
      country: item.product.country,
      product_type: item.product.productType,
      unit_price: Number(item.product.unitPrice),
      quantity: Number(item.quantity),
      sub_total_price: subTotal,
    };
  });
};

module.exports.deleteById = async function deleteById(cartItemId) {
  try {
    const deletedItem = await prisma.cartItem.delete({
      where: { id: parseInt(cartItemId, 10) }
    });

    // Update parent cart.updatedAt
    await prisma.cart.update({
      where: { id: deletedItem.cartId },
      data: { updatedAt: new Date() }
    });

    return deletedItem;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      throw new Error(`Cart item ${cartItemId} not found`);
    }
    throw error;
  }
};

module.exports.updateById = async function updateById(cartItemId, quantity) {
  if (quantity <= 0) {
    return Promise.reject(new Error('Quantity must be greater than 0'));
  }

  try {
    const updatedItem = await prisma.cartItem.update({
      where: { id: parseInt(cartItemId, 10) },
      data: { quantity }
    });

    // Update parent cart.updatedAt
    await prisma.cart.update({
      where: { id: updatedItem.cartId },
      data: { updatedAt: new Date() }
    });

    return updatedItem;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      throw new Error(`Cart item ${cartItemId} not found`);
    }
    throw error;
  }
};

module.exports.getCartSummary = async function getCartSummary(memberId) {
  // Fetch cart with items and products
  const cart = await prisma.cart.findFirst({
    where: { memberId },
    include: {
      cartItem: {
        include: {
          product: {
            select: {
              unitPrice: true,
              name: true,
              productType: true
            }
          }
        }
      }
    }
  });

  if (!cart || cart.cartItem.length === 0) {
    return {
      totalQuantity: 0,
      totalPrice: 0
    };
  }

  // Calculate totals
  const summary = cart.cartItem.reduce((acc, item) => {
    const quantity = Number(item.quantity);
    acc.totalQuantity += quantity;
    acc.totalPrice += quantity * item.product.unitPrice;
    return acc;
  }, { totalQuantity: 0, totalPrice: 0 });

  return summary;
};
