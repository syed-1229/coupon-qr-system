import { Router } from 'express';
import { couponController } from '../controllers/coupon.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

/**
 * @swagger
 * /api/coupons:
 *   get:
 *     summary: List coupons with filtering and pagination
 *     tags: [Coupons]
 */
router.get('/', couponController.getCoupons.bind(couponController));

router.get('/stats', couponController.getCouponStats.bind(couponController));

/**
 * @swagger
 * /api/coupons/{id}:
 *   get:
 *     summary: Get a single coupon by ID
 *     tags: [Coupons]
 */
router.get('/:id', couponController.getCouponById.bind(couponController));

router.get('/qr-preview/:couponCode', couponController.getQRPreview.bind(couponController));

router.patch(
  '/:id/block',
  authorize('superadmin', 'admin'),
  couponController.blockCoupon.bind(couponController)
);

export default router;
