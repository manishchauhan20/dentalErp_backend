import { Router } from 'express';
import InventoryItem from '../models/InventoryItem.js';
import { store } from '../data/memoryStore.js';
import { createCrudRouter } from '../utils/crud.js';

export default createCrudRouter(Router(), InventoryItem, store.inventory, 'i');
