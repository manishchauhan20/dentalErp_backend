import mongoose from 'mongoose';

export function mongoReady() {
  return mongoose.connection.readyState === 1;
}

export function createCrudRouter(router, Model, collection, prefix) {
  router.get('/', async (req, res, next) => {
    try {
      if (mongoReady()) {
        const items = await Model.find().sort({ createdAt: -1 });
        return res.json(items);
      }
      return res.json(collection);
    } catch (error) {
      return next(error);
    }
  });

  router.post('/', async (req, res, next) => {
    try {
      if (mongoReady()) {
        const item = await Model.create(req.body);
        return res.status(201).json(item);
      }
      const item = { _id: `${prefix}${Date.now()}`, ...req.body, createdAt: new Date().toISOString() };
      collection.unshift(item);
      return res.status(201).json(item);
    } catch (error) {
      return next(error);
    }
  });

  router.put('/:id', async (req, res, next) => {
    try {
      if (mongoReady()) {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
          return res.status(404).json({ message: 'Record not found' });
        }
        const item = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        return item ? res.json(item) : res.status(404).json({ message: 'Record not found' });
      }
      const index = collection.findIndex((item) => item._id === req.params.id);
      if (index === -1) return res.status(404).json({ message: 'Record not found' });
      collection[index] = { ...collection[index], ...req.body };
      return res.json(collection[index]);
    } catch (error) {
      return next(error);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      if (mongoReady()) {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
          return res.status(404).json({ message: 'Record not found' });
        }
        const item = await Model.findByIdAndDelete(req.params.id);
        return item ? res.status(204).end() : res.status(404).json({ message: 'Record not found' });
      }
      const index = collection.findIndex((item) => item._id === req.params.id);
      if (index === -1) return res.status(404).json({ message: 'Record not found' });
      collection.splice(index, 1);
      return res.status(204).end();
    } catch (error) {
      return next(error);
    }
  });

  return router;
}
