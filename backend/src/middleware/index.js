import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
export const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
export async function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  let id;
  try { id = jwt.verify(token, process.env.JWT_SECRET).id; } catch { fail(401, 'Veuillez vous connecter'); }
  req.user = await User.findById(id) ?? fail(401, 'Compte introuvable');
  next();
}
export const admin = (req, res, next) => req.user.role === 'admin' ? next() : fail(403, 'Accès réservé à l’administrateur');
export function errors(err, req, res, next) {
  const status = err.status || (['ValidationError', 'CastError'].includes(err.name) ? 400 : err.code === 11000 ? 409 : 500);
  if (status === 500) console.error(err);
  res.status(status).json({ message: err.code === 11000 ? 'Cette valeur existe déjà' : status === 500 ? 'Erreur serveur' : err.message });
}
