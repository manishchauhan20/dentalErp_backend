import { Router } from 'express';
import Patient from '../models/Patient.js';
import { store } from '../data/memoryStore.js';
import { createCrudRouter } from '../utils/crud.js';

export default createCrudRouter(Router(), Patient, store.patients, 'p');
