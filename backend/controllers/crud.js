module.exports = (Model, populate = '') => ({
  list: async (req, res, next) => {
    try {
      let query = Model.find();
      if (populate) query = query.populate(populate);
      const docs = await query;
      res.json({ data: docs });
    } catch (e) {
      next(e);
    }
  },

  get: async (req, res, next) => {
    try {
      let query = Model.findById(req.params.id);
      if (populate) query = query.populate(populate);
      const doc = await query;
      if (!doc) return res.status(404).json({ message: 'Introuvable' });
      res.json({ data: doc });
    } catch (e) {
      next(e);
    }
  },

  create: async (req, res, next) => {
    try {
      const doc = await Model.create(req.body);
      res.status(201).json({ data: doc });
    } catch (e) {
      next(e);
    }
  },

  update: async (req, res, next) => {
    try {
      const doc = await Model.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      });
      if (!doc) return res.status(404).json({ message: 'Introuvable' });
      res.json({ data: doc });
    } catch (e) {
      next(e);
    }
  },

  remove: async (req, res, next) => {
    try {
      const doc = await Model.findByIdAndDelete(req.params.id);
      if (!doc) return res.status(404).json({ message: 'Introuvable' });
      res.json({ data: doc });
    } catch (e) {
      next(e);
    }
  },
});