import { Router } from 'express';
import Appointment from '../models/Appointment.js';
import { store } from '../data/memoryStore.js';
import { createCrudRouter } from '../utils/crud.js';

export default createCrudRouter(Router(), Appointment, store.appointments, 'a');
