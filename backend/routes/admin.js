const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// ✅ Import correct du MODÈLE (pas déstructuré)
const Product = require('../models/Product');
const Category = require('../models/Category');
const User = require('../models/User');

/* ------------------------------------------------------------------ */
/*  Middleware : vérifier que l'utilisateur est admin                  */
/* ------------------------------------------------------------------ */
function requireAdmin(req, res, next) {
  // Si tu as un middleware auth déjà en place, utilise-le
  // Ici on suppose que req.user est défini par ton middleware global
  if (!req.user || req.user.role === 'CUSTOMER') {
    return res.status(403).json({ message: 'Accès refusé' });
  }
  next();
}

/* ================================================================== */
/*  PRODUITS                                                          */
/* ================================================================== */

/* ---- GET /admin/products ---- */
router.get('/products', requireAdmin, async (req, res) => {
  try {
    const { q } = req.query;
    const filter = {};
    if (q && q.trim()) {
      filter.name = new RegExp(q.trim(), 'i');
    }
    const products = await Product.find(filter)
      .populate('category')
      .sort({ createdAt: -1 });
    res.json({ data: products });
  } catch (err) {
    console.error('GET /admin/products error:', err);
    res.status(500).json({ message: err.message || 'Erreur serveur' });
  }
});

/* ---- POST /admin/products ---- */
router.post('/products', requireAdmin, async (req, res) => {
  try {
    console.log('Product model:', typeof Product, 'create:', typeof Product.create);

    const { name, price, cost, image, description, category, variants } = req.body;

    // Validation minimale
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Le nom est requis' });
    }
    if (price === undefined || price === null || Number.isNaN(Number(price))) {
      return res.status(400).json({ message: 'Le prix est requis et doit être un nombre' });
    }

    // Construction du document
    const doc = {
      name: name.trim(),
      description: description || '',
      price: Number(price),
      cost: Number(cost) || 0,
      image: image || '',
    };

    // Catégorie (si fournie)
    if (category && mongoose.Types.ObjectId.isValid(category)) {
      doc.category = category;
    }

    // Variantes (si fournies)
    if (Array.isArray(variants) && variants.length > 0) {
      doc.variants = variants;
    }

    // ✅ Appel correct : Product est un modèle Mongoose avec .create()
    const product = await Product.create(doc);
    res.status(201).json({ data: product });
  } catch (err) {
    console.error('POST /admin/products error:', err);
    res.status(500).json({ message: err.message || 'Erreur serveur' });
  }
});

/* ---- PUT /admin/products/:id ---- */
router.put('/products/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID invalide' });
    }

    const { name, price, cost, image, description, category } = req.body;
    const update = {};

    if (name !== undefined) update.name = name;
    if (price !== undefined) update.price = Number(price);
    if (cost !== undefined) update.cost = Number(cost);
    if (image !== undefined) update.image = image;
    if (description !== undefined) update.description = description;
    if (category && mongoose.Types.ObjectId.isValid(category)) {
      update.category = category;
    }

    const product = await Product.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    }).populate('category');

    if (!product) {
      return res.status(404).json({ message: 'Produit introuvable' });
    }
    res.json({ data: product });
  } catch (err) {
    console.error('PUT /admin/products/:id error:', err);
    res.status(500).json({ message: err.message || 'Erreur serveur' });
  }
});

/* ---- DELETE /admin/products/:id ---- */
router.delete('/products/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID invalide' });
    }
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Produit introuvable' });
    }
    res.json({ data: deleted });
  } catch (err) {
    console.error('DELETE /admin/products/:id error:', err);
    res.status(500).json({ message: err.message || 'Erreur serveur' });
  }
});

/* ================================================================== */
/*  CATÉGORIES                                                        */
/* ================================================================== */

router.get('/categories', requireAdmin, async (req, res) => {
  try {
    const cats = await Category.find().sort({ name: 1 });
    res.json({ data: cats });
  } catch (err) {
    console.error('GET /admin/categories error:', err);
    res.status(500).json({ message: err.message || 'Erreur serveur' });
  }
});

router.post('/categories', requireAdmin, async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: 'Nom requis' });
    const category = await Category.create({ name, description });
    res.status(201).json({ data: category });
  } catch (err) {
    console.error('POST /admin/categories error:', err);
    res.status(500).json({ message: err.message || 'Erreur serveur' });
  }
});

router.put('/categories/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    const category = await Category.findByIdAndUpdate(
      id,
      { name, description },
      { new: true }
    );
    if (!category) return res.status(404).json({ message: 'Catégorie introuvable' });
    res.json({ data: category });
  } catch (err) {
    console.error('PUT /admin/categories/:id error:', err);
    res.status(500).json({ message: err.message || 'Erreur serveur' });
  }
});

router.delete('/categories/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Category.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Catégorie introuvable' });
    res.json({ data: deleted });
  } catch (err) {
    console.error('DELETE /admin/categories/:id error:', err);
    res.status(500).json({ message: err.message || 'Erreur serveur' });
  }
});

module.exports = router;