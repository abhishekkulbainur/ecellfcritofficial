import { Router } from 'express';
import { requireAllowedOrigin } from '../middleware/csrf.js';
import { enquiryLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { createEnquirySchema } from '../validators/public.validators.js';
import { fetchPublicSiteData, submitContactEnquiry } from '../controllers/public.controller.js';

const router = Router();

router.get('/site-data', fetchPublicSiteData);
router.post(
  '/enquiries',
  enquiryLimiter,
  requireAllowedOrigin,
  validate({ body: createEnquirySchema }),
  submitContactEnquiry
);

export default router;
