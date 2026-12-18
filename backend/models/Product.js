const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    price: { type: Number, required: true, min: 0 },
    cost: { type: Number, default: 0, min: 0 },
    image: { type: String, default: '' },
    active: { type: Boolean, default: true },
    gender: {
      type: String,
      enum: ['FEMALE', 'MALE', 'UNISEX', ''],
      default: '',
    },
    variants: [
      {
        size: String,
        color: String,
        stock: { type: Number, default: 0, min: 0 },
        sku: String,
      },
    ],
    lowStockThreshold: { type: Number, default: 5 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);