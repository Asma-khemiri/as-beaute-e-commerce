const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Product = require('../models/Product');

/* ------------------------------------------------------------------ */
/*  GET /products                                                     */
/*  Query params supportés :                                          */
/*    - q          : recherche texte (nom, marque, description)       */
/*    - category   : _id de catégorie                                 */
/*    - brand      : nom de marque                                    */
/*    - minPrice   : prix minimum                                     */
/*    - maxPrice   : prix maximum                                     */
/*    - sort       : popular | price-asc | price-desc | new           */
/* ------------------------------------------------------------------ */
router.get('/', async (req, res) => {
  try {
    const { q, category, brand, minPrice, maxPrice, sort } = req.query;

    const filter = {};

    /* ---- Recherche texte ---- */
    if (q && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [
        { name: regex },
        { brand: regex },
        { description: regex },
      ];
    }

    /* ---- Filtre catégorie ---- */
    if (category && category.trim()) {
      if (mongoose.Types.ObjectId.isValid(category)) {
        filter.category = category;
      } else {
        return res.json({ data: [] });
      }
    }

    /* ---- Filtre marque ---- */
    if (brand && brand.trim()) {
      filter.brand = new RegExp(`^${brand.trim()}$`, 'i');
    }

    /* ---- Filtre prix ---- */
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && minPrice !== '') {
        const min = Number(minPrice);
        if (!Number.isNaN(min)) filter.price.$gte = min;
      }
      if (maxPrice !== undefined && maxPrice !== '') {
        const max = Number(maxPrice);
        if (!Number.isNaN(max)) filter.price.$lte = max;
      }
      if (Object.keys(filter.price).length === 0) delete filter.price;
    }

    /* ---- Tri ---- */
    let sortOption = { createdAt: -1 };
    switch (sort) {
      case 'price-asc':
        sortOption = { price: 1 };
        break;
      case 'price-desc':
        sortOption = { price: -1 };
        break;
      case 'new':
        sortOption = { createdAt: -1 };
        break;
      case 'popular':
      default:
        sortOption = { rating: -1, sales: -1, createdAt: -1 };
        break;
    }

    const products = await Product.find(filter)
      .populate('category')
      .sort(sortOption);

    res.json({ data: products });
  } catch (err) {
    console.error('GET /products error:', err);
    res.status(500).json({ message: err.message || 'Erreur serveur' });
  }
});

/* ------------------------------------------------------------------ */
/*  GET /products/:id                                                 */
/* ------------------------------------------------------------------ */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID invalide' });
    }
    const product = await Product.findById(id).populate('category');
    if (!product) {
      return res.status(404).json({ message: 'Produit introuvable' });
    }
    res.json({ data: product });
  } catch (err) {
    console.error('GET /products/:id error:', err);
    res.status(500).json({ message: err.message || 'Erreur serveur' });
  }
});

module.exports = router;