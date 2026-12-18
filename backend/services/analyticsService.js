const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

/* ------------------------------------------------------------------ */
/*  Dashboard admin                                                    */
/* ------------------------------------------------------------------ */
async function dashboard() {
  const [totalOrders, totalProducts, totalUsers, revenueAgg] = await Promise.all([
    Order.countDocuments(),
    Product.countDocuments(),
    User.countDocuments(),
    Order.aggregate([
      { $match: { status: { $ne: 'CANCELLED' } } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
  ]);

  const recentOrders = await Order.find()
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('user', 'name email');

  const topProducts = await Order.aggregate([
    { $unwind: '$items' },
    { $match: { status: { $ne: 'CANCELLED' } } },
    {
      $group: {
        _id: '$items.product',
        name: { $first: '$items.name' },
        qty: { $sum: '$items.qty' },
        revenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } },
      },
    },
    { $sort: { qty: -1 } },
    { $limit: 5 },
  ]);

  return {
    totalOrders,
    totalProducts,
    totalUsers,
    totalRevenue: revenueAgg[0]?.total || 0,
    recentOrders,
    topProducts,
  };
}

module.exports = { dashboard };