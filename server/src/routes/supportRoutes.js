import express from 'express';
import { getFaqs, createSupportTicket } from '../controllers/supportController.js';

const router = express.Router();

router.get('/faqs', getFaqs);
router.post('/ticket', createSupportTicket);

export default router;
