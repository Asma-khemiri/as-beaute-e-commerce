import 'dotenv/config';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { User, Category, Product } from './models/index.js';
const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
await mongoose.connect(MONGO_URI);
if (!await User.exists({ email: ADMIN_EMAIL }))
  await User.create({ name: 'Admin', email: ADMIN_EMAIL, password: await bcrypt.hash(ADMIN_PASSWORD, 12), role: 'admin' });
if (!await Product.exists({})) {
  const [f, h, acc] = await Category.create([{ name: 'Femme' }, { name: 'Homme' }, { name: 'Accessoires' }]);
  await Product.create([
    { name: 'Robe midi en lin', price: 129, promoPrice: 99, sizes: ['S', 'M', 'L'], stock: 12, popular: true, category: f },
    { name: 'Chemise en coton', price: 89, sizes: ['M', 'L', 'XL'], stock: 20, popular: true, category: h },
    { name: 'Sac bandoulière', price: 75, sizes: ['Unique'], stock: 8, popular: true, category: acc }
  ]);
}
await mongoose.disconnect();
console.log('Base initialisée');
