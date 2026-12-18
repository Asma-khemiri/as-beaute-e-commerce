import { Product, Category, Cart, Order, User } from '../models/index.js';
import { fail } from '../middleware/index.js';
const found = (doc) => doc ?? fail(404, 'Élément introuvable');

export async function listProducts(req, res) {
  const { q, category, size, min, max, popular } = req.query;
  const filter = {};
  if (q) filter.name = { $regex: String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (category) filter.category = String(category);
  if (size) filter.sizes = String(size);
  if (popular) filter.popular = true;
  if (min || max) {
    const price = { $ifNull: ['$promoPrice', '$price'] };
    filter.$expr = { $and: [{ $gte: [price, Number(min) || 0] }, { $lte: [price, Number(max) || 1e9] }] };
  }
  res.json(await Product.find(filter).populate('category').sort('-createdAt'));
}
export const getProduct = async (req, res) => res.json(found(await Product.findById(req.params.id).populate('category')));

export const crud = (Model) => ({
  list: async (req, res) => res.json(await Model.find().sort('name')),
  create: async (req, res) => res.status(201).json(await Model.create(req.body)),
  update: async (req, res) => res.json(found(await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }))),
  remove: async (req, res) => {
    if (Model === Category && await Product.exists({ category: req.params.id })) fail(409, 'Cette catégorie contient des produits');
    found(await Model.findByIdAndDelete(req.params.id));
    res.status(204).end();
  }
});

export const getCart = async (req, res) =>
  res.json(await Cart.findOne({ user: req.user.id }).populate('items.product') ?? { items: [] });
export async function saveCart(req, res) {
  const cart = await Cart.findOneAndUpdate({ user: req.user.id }, { items: req.body.items },
    { new: true, upsert: true, runValidators: true }).populate('items.product');
  res.json(cart);
}

const restock = (items) => Promise.all(items.map(i => Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty } })));
export async function createOrder(req, res) {
  const cart = await Cart.findOne({ user: req.user.id });
  if (!cart?.items.length) fail(400, 'Votre panier est vide');
  const items = [];
  try {
    for (const { product, size, qty } of cart.items) {
      const p = await Product.findOneAndUpdate({ _id: product, stock: { $gte: qty } }, { $inc: { stock: -qty } });
      if (!p) fail(409, 'Stock insuffisant pour un article du panier');
      items.push({ product, size, qty, name: p.name, price: p.promoPrice ?? p.price });
    }
    const total = Math.round(items.reduce((s, i) => s + i.price * i.qty, 0) * 1000) / 1000;
    const order = await Order.create({ user: req.user.id, items, total, address: req.body.address, phone: req.body.phone });
    await cart.deleteOne();
    res.status(201).json(order);
  } catch (e) { await restock(items); throw e; }
}
export const myOrders = async (req, res) => res.json(await Order.find({ user: req.user.id }).sort('-createdAt'));
export const allOrders = async (req, res) => res.json(await Order.find().populate('user', 'name email').sort('-createdAt'));
export async function setStatus(req, res) {
  const order = found(await Order.findById(req.params.id));
  if (order.status === 'annulée') fail(409, 'Cette commande est déjà annulée');
  order.status = req.body.status;
  await order.save();
  if (order.status === 'annulée') await restock(order.items);
  res.json(order);
}
export async function deleteOrder(req, res) {
  const order = found(await Order.findByIdAndDelete(req.params.id));
  if (['en attente', 'confirmée'].includes(order.status)) await restock(order.items);
  res.status(204).end();
}
export const listUsers = async (req, res) => res.json(await User.find().sort('name'));
export async function setRole(req, res) {
  if (req.params.id === req.user.id) fail(400, 'Impossible de modifier votre propre rôle');
  res.json(found(await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true, runValidators: true })));
}
export async function deleteUser(req, res) {
  if (req.params.id === req.user.id) fail(400, 'Impossible de supprimer votre propre compte');
  found(await User.findByIdAndDelete(req.params.id));
  await Cart.deleteOne({ user: req.params.id });
  res.status(204).end();
}
export async function stats(req, res) {
  const [clients, products, orders, sales] = await Promise.all([
    User.countDocuments({ role: 'client' }), Product.countDocuments(), Order.countDocuments(),
    Order.aggregate([{ $match: { status: { $ne: 'annulée' } } }, { $group: { _id: null, total: { $sum: '$total' } } }])
  ]);
  res.json({ clients, products, orders, sales: sales[0]?.total ?? 0 });
}
