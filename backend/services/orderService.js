const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');

/* ------------------------------------------------------------------ */
/*  Créer une commande                                                */
/* ------------------------------------------------------------------ */
async function createOrder(userId, payload) {
  const { items, couponCode } = payload;

  if (!Array.isArray(items) || items.length === 0) {
    throw Object.assign(new Error('Panier vide'), { status: 400 });
  }

  let total = 0;
  const enrichedItems = [];

  for (const item of items) {
    if (!item.product || !mongoose.Types.ObjectId.isValid(item.product)) {
      throw Object.assign(new Error(`Produit invalide : ${item.product}`), { status: 400 });
    }

    const product = await Product.findById(item.product);
    if (!product) {
      throw Object.assign(new Error(`Produit introuvable : ${item.product}`), { status: 404 });
    }

    const qty = Number(item.qty) || 1;
    total += Number(product.price) * qty;

    enrichedItems.push({
      product: product._id,
      name: product.name,
      price: product.price,
      size: item.size,
      color: item.color,
      qty,
    });
  }

  let discount = 0;
  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
    if (coupon && coupon.active) {
      discount =
        coupon.type === 'PERCENT'
          ? (total * Number(coupon.value)) / 100
          : Number(coupon.value);
    }
  }

  const order = await Order.create({
    user: userId,
    items: enrichedItems,
    subtotal: total,
    discount,
    total: Math.max(0, total - discount),
    couponCode: couponCode || null,
    status: 'PENDING',
    paymentStatus: 'UNPAID',
  });

  return order;
}

/* ------------------------------------------------------------------ */
/*  Annuler une commande + restock                                     */
/* ------------------------------------------------------------------ */
async function cancelOrder(orderId) {
  const order = await Order.findById(orderId);
  if (!order) throw Object.assign(new Error('Commande introuvable'), { status: 404 });
  if (order.status === 'CANCELLED') {
    throw Object.assign(new Error('Commande déjà annulée'), { status: 400 });
  }

  for (const item of order.items) {
    if (!item.product) continue;
    const product = await Product.findById(item.product);
    if (!product || !product.variants?.length) continue;

    product.variants.forEach((v) => {
      if (v.size === item.size && v.color === item.color) {
        v.stock = (v.stock || 0) + (item.qty || 1);
      }
    });
    await product.save();
  }

  order.status = 'CANCELLED';
  await order.save();
  return order;
}

module.exports = { createOrder, cancelOrder };