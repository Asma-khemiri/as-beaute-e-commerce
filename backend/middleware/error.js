module.exports = (err, req, res, next) => {
  if (err.name === 'ValidationError') err.status = 400;
  if (err.code === 11000) { err.status = 409; err.message = 'Valeur déjà existante'; }
  res.status(err.status || 500).json({ message: err.message || 'Erreur serveur' });
};
