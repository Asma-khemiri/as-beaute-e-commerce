require('dotenv').config(); const mongoose = require('mongoose');
const User = require('../models/User'), Category = require('../models/Category'), Product = require('../models/Product'), Carrier = require('../models/Carrier'), Coupon = require('../models/Coupon');
(async () => {
  await mongoose.connect(process.env.MONGO_URI); await Promise.all([User, Category, Product, Carrier, Coupon].map(m => m.deleteMany()));
  for (const [name, email, role] of [['Admin', 'admin@asmode.tn', 'ADMIN'], ['Manager', 'manager@asmode.tn', 'MANAGER'], ['Stock', 'stock@asmode.tn', 'STOCK_MANAGER'], ['Client', 'client@asmode.tn', 'CUSTOMER']]) await User.create({ name, email, role, password: 'password123' });
  const cats = await Category.insertMany([{ name: 'Femme' }, { name: 'Homme' }, { name: 'Accessoires' }]);
  const names = ['Robe lin', 'Chemise rayée', 'Pull laine', 'Pantalon droit', 'Veste en jean', 'Écharpe', 'Manteau long', 'Jupe plissée'];
  const sizes = ['S', 'M', 'L'], colors = ['Noir', 'Beige'];
  await Product.insertMany(names.map((n, i) => ({ name: n, description: 'Collection AS Mode', category: cats[i % 3]._id, price: 60 + i * 15, cost: 30 + i * 6, image: `/images/product-${i + 1}.svg`, variants: sizes.flatMap(s => colors.map(c => ({ size: s, color: c, stock: 10, sku: `${i}-${s}-${c}` }))) })));
  await Carrier.create({ name: 'Rapid Poste', zones: [{ zone: 'Tunis', fee: 5 }, { zone: 'Sfax', fee: 8 }] });
  await Coupon.create({ code: 'BIENVENUE10', value: 10 });
  console.log('Seed OK — comptes: admin@asmode.tn / password123'); process.exit();
})();
