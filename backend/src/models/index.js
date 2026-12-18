import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name, required: true });
const opts = { timestamps: true };
const qty = { type: Number, required: true, min: 1, validate: Number.isInteger };

export const User = model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, match: /^\S+@\S+\.\S+$/ },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['client', 'admin'], default: 'client' }
}, opts));
export const Category = model('Category', new Schema({
  name: { type: String, required: true, unique: true, trim: true }
}, opts));
export const Product = model('Product', new Schema({
  name: { type: String, required: true, trim: true },
  description: String,
  price: { type: Number, required: true, min: 0 },
  promoPrice: { type: Number, min: 0 },
  image: String,
  sizes: [String],
  stock: { type: Number, default: 0, min: 0 },
  popular: Boolean,
  category: ref('Category')
}, opts));
export const Cart = model('Cart', new Schema({
  user: { ...ref('User'), unique: true },
  items: [{ product: ref('Product'), size: String, qty }]
}, opts));
export const Order = model('Order', new Schema({
  user: ref('User'),
  items: [{ product: ref('Product'), name: String, price: Number, size: String, qty }],
  total: Number,
  address: { type: String, required: true },
  phone: { type: String, required: true },
  status: { type: String, enum: ['en attente', 'confirmée', 'expédiée', 'livrée', 'annulée'], default: 'en attente' }
}, opts));
