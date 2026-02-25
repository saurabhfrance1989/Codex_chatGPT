import { Router } from 'express';
import { authorizeRoles, authenticate } from '../middleware/auth.js';
import {
  getPricingProfiles,
  getSizingFormula,
  getSubsidySlabs,
  replaceSubsidySlabs,
  updateSizingFormula,
  upsertPricingProfile,
} from '../controllers/adminController.js';

const router = Router();

router.use(authenticate, authorizeRoles('admin'));

router.get('/health', (req, res) => {
  res.json({ message: 'Admin routes active' });
});
router.get('/pricing-profiles', getPricingProfiles);
router.post('/pricing-profiles', upsertPricingProfile);
router.get('/subsidy-slabs', getSubsidySlabs);
router.post('/subsidy-slabs', replaceSubsidySlabs);
router.get('/sizing-formula', getSizingFormula);
router.put('/sizing-formula', updateSizingFormula);

export default router;
