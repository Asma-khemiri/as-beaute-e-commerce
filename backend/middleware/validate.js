const { validationResult } = require('express-validator');
module.exports = (req, res, next) => {
  const r = validationResult(req);
  r.isEmpty() ? next() : res.status(400).json({ message: 'Données invalides', errors: r.array() });
};
