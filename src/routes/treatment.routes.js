import { Router } from 'express';
import ToothTreatment from '../models/ToothTreatment.js';
import { store } from '../data/memoryStore.js';
import { mongoReady } from '../utils/crud.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    if (mongoReady()) {
      const treatments = await ToothTreatment.find().sort({ toothNumber: 1 });
      return res.json(treatments);
    }
    return res.json(store.toothTreatments);
  } catch (error) {
    return next(error);
  }
});

router.put('/tooth/:toothNumber', async (req, res, next) => {
  try {
    const toothNumber = Number(req.params.toothNumber);
    if (mongoReady()) {
      const treatment = await ToothTreatment.findOneAndUpdate(
        { toothNumber },
        { toothNumber, ...req.body },
        { new: true, upsert: true, runValidators: true },
      );
      return res.json(treatment);
    }
    const index = store.toothTreatments.findIndex((item) => item.toothNumber === toothNumber);
    const record = { _id: `t${Date.now()}`, toothNumber, ...req.body };
    if (index >= 0) store.toothTreatments[index] = { ...store.toothTreatments[index], ...record };
    else store.toothTreatments.push(record);
    return res.json(index >= 0 ? store.toothTreatments[index] : record);
  } catch (error) {
    return next(error);
  }
});

router.delete('/tooth/:toothNumber', async (req, res, next) => {
  try {
    const toothNumber = Number(req.params.toothNumber);
    if (mongoReady()) {
      await ToothTreatment.findOneAndDelete({ toothNumber });
      return res.status(204).end();
    }
    const index = store.toothTreatments.findIndex((item) => item.toothNumber === toothNumber);
    if (index >= 0) store.toothTreatments.splice(index, 1);
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
});

export default router;
