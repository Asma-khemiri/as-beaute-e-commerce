const r = require('express').Router();
const { body } = require('express-validator');
const jwt = require('jsonwebtoken');
const { protect, allow } = require('../middleware/auth');
const validate = require('../middleware/validate');
const crud = require('../controllers/crud');
const User = require('../models/User');
const Order = require('../models/Order');
const orderService = require('../services/orderService');
const analytics = require('../services/analyticsService');
const audit = require('../utils/audit');
const AppError = require('../utils/AppError');
const Product = require('../models/Product');

const sign = (u) =>
  jwt.sign({ id: u._id }, process.env.JWT_SECRET || 'secret-dev', {
    expiresIn: '7d',
  });

/* ================================================================== */
/*  AUTH                                                              */
/* ================================================================== */
r.post(
  '/auth/register',
  [
    body('name').notEmpty(),
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
    validate,
  ],
  async (req, res, next) => {
    try {
      const u = await User.create({
        name: req.body.name,
        email: req.body.email,
        password: req.body.password,
        role: 'CUSTOMER',
      });
      res.status(201).json({
        token: sign(u),
        user: { id: u._id, name: u.name, role: u.role },
      });
    } catch (e) {
      next(e);
    }
  }
);

r.post('/auth/login', async (req, res, next) => {
  try {
    const u = await User.findOne({ email: req.body.email }).select('+password');
    if (!u || !(await u.check(req.body.password)))
      throw new AppError('Identifiants incorrects', 401);
    res.json({
      token: sign(u),
      user: { id: u._id, name: u.name, role: u.role },
    });
  } catch (e) {
    next(e);
  }
});

/* ================================================================== */
/*  PUBLIC : catalogue                                                */
/* ================================================================== */
const P = crud(Product, 'category');

/* ✅ GET /products avec filtres q + category + gender */
r.get('/products', async (req, res, next) => {
  try {
    const { q, category, gender } = req.query;
    const filter = {};

    if (q && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [{ name: regex }, { description: regex }];
    }

    if (category && category.trim()) {
      filter.category = category;
    }

    if (gender && gender.trim()) {
      filter.gender = gender;
    }

    const products = await Product.find(filter)
      .populate('category')
      .sort({ createdAt: -1 });

    res.json({ data: products });
  } catch (e) {
    next(e);
  }
});

r.get('/products/:id', P.get);
r.get('/categories', crud(require('../models/Category')).list);
r.post('/messages', crud(require('../models/Message')).create);

/* ================================================================== */
/*  BOUTIQUE (client connecté)                                        */
/* ================================================================== */
r.post('/orders', protect, async (req, res, next) => {
  try {
    res.status(201).json(await orderService.createOrder(req.user._id, req.body));
  } catch (e) {
    next(e);
  }
});

r.get('/orders/mine', protect, async (req, res, next) => {
  try {
    res.json(await Order.find({ user: req.user._id }).sort('-createdAt'));
  } catch (e) {
    next(e);
  }
});

r.post('/reviews', protect, async (req, res, next) => {
  try {
    res
      .status(201)
      .json(
        await require('../models/Review').create({
          ...req.body,
          user: req.user._id,
        })
      );
  } catch (e) {
    next(e);
  }
});

r.post('/complaints', protect, async (req, res, next) => {
  try {
    res
      .status(201)
      .json(
        await require('../models/Complaint').create({
          ...req.body,
          user: req.user._id,
        })
      );
  } catch (e) {
    next(e);
  }
});

/* ================================================================== */
/*  ADMIN                                                             */
/* ================================================================== */
const staff = allow('ADMIN', 'MANAGER');
const stock = allow('ADMIN', 'MANAGER', 'STOCK_MANAGER');

/* ---- Dashboard ---- */
r.get('/admin/dashboard', protect, staff, async (req, res, next) => {
  try {
    res.json(await analytics.dashboard());
  } catch (e) {
    next(e);
  }
});

/* ---- Annulation commande ---- */
r.post('/admin/orders/:id/cancel', protect, staff, async (req, res, next) => {
  try {
    const o = await orderService.cancelOrder(req.params.id);
    audit(req, 'CANCEL', 'Order', o._id);
    res.json(o);
  } catch (e) {
    next(e);
  }
});

/* ---- Produits (routes spécifiques) ---- */
r.get('/admin/products', protect, stock, P.list);
r.get('/admin/products/:id', protect, stock, P.get);
r.post('/admin/products', protect, stock, P.create);
r.put('/admin/products/:id', protect, stock, P.update);
r.delete('/admin/products/:id', protect, staff, P.remove);

/* ---- Helper CRUD admin générique ---- */
const res_ = (path, model, roles, pop = '') => {
  const c = crud(require('../models/' + model), pop);
  r.get(`/admin/${path}`, protect, roles, c.list);
  r.get(`/admin/${path}/:id`, protect, roles, c.get);
  r.post(`/admin/${path}`, protect, roles, c.create);
  r.put(`/admin/${path}/:id`, protect, roles, c.update);
  r.delete(`/admin/${path}/:id`, protect, roles, c.remove);
};

/* ---- Autres ressources admin ---- */
res_('categories', 'Category', staff);
res_('users', 'User', allow('ADMIN'));
res_('suppliers', 'Supplier', stock);
res_('orders', 'Order', staff, 'user carrier');
res_('promotions', 'Promotion', staff);
res_('coupons', 'Coupon', staff);
res_('reviews', 'Review', staff, 'product user');
res_('messages', 'Message', staff);
res_('complaints', 'Complaint', staff, 'user order');
res_('carriers', 'Carrier', staff);
res_('invoices', 'Invoice', staff, 'order');
res_('purchase-orders', 'PurchaseOrder', stock, 'supplier');
res_('stock-movements', 'StockMovement', stock, 'product');
res_('audit-logs', 'AuditLog', allow('ADMIN'), 'user');

module.exports = r;