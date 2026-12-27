import { Router } from 'express';
import { campaignController } from '../controllers/campaign.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { createCampaignSchema, generateCouponsSchema } from '../validators/campaign.validator';

const router = Router();

// All campaign routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /api/campaign:
 *   post:
 *     summary: Create a new campaign
 *     tags: [Campaign]
 */
router.post(
  '/',
  authorize('superadmin', 'admin'),
  validate(createCampaignSchema),
  campaignController.createCampaign.bind(campaignController)
);

/**
 * @swagger
 * /api/campaign/generate-coupons:
 *   post:
 *     summary: Trigger bulk coupon + QR generation
 *     tags: [Campaign]
 */
router.post(
  '/generate-coupons',
  authorize('superadmin', 'admin'),
  validate(generateCouponsSchema),
  campaignController.generateCoupons.bind(campaignController)
);

/**
 * @swagger
 * /api/campaign:
 *   get:
 *     summary: List all campaigns with pagination
 *     tags: [Campaign]
 */
router.get('/', campaignController.getCampaigns.bind(campaignController));

router.get('/:id', campaignController.getCampaignById.bind(campaignController));

router.patch(
  '/:id/status',
  authorize('superadmin', 'admin'),
  campaignController.updateStatus.bind(campaignController)
);

export default router;
