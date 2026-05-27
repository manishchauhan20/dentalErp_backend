import { Router } from 'express';
import Bill from '../models/Bill.js';
import { store } from '../data/memoryStore.js';
import { createCrudRouter } from '../utils/crud.js';

export default createCrudRouter(Router(), Bill, store.bills, 'b');
