import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { fail } from '../middleware/index.js';
const session = (u) => ({
  token: jwt.sign({ id: u.id }, process.env.JWT_SECRET, { expiresIn: '7d' }),
  user: { id: u.id, name: u.name, email: u.email, role: u.role }
});
export async function register(req, res) {
  const { name, email, password } = req.body;
  if (!password || password.length < 8) fail(400, 'Mot de passe : 8 caractères minimum');
  res.status(201).json(session(await User.create({ name, email, password: await bcrypt.hash(password, 12) })));
}
export async function login(req, res) {
  const u = await User.findOne({ email: String(req.body.email).toLowerCase() }).select('+password');
  if (!u || !await bcrypt.compare(String(req.body.password), u.password)) fail(401, 'Email ou mot de passe incorrect');
  res.json(session(u));
}
