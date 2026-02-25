import { Router } from 'express';
import { createProposal, downloadProposalPdf, getProposalById } from '../controllers/proposalController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.post('/', createProposal);
router.get('/:id', getProposalById);
router.post('/pdf', downloadProposalPdf);

export default router;
