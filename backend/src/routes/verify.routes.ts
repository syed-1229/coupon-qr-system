import { Router } from 'express';
import { verifyController } from '../controllers/verify.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { verifyRateLimiter } from '../middlewares/rateLimiter.middleware';

const router = Router();

/**
 * @swagger
 * /api/verify/logs:
 *   get:
 *     summary: Get scan logs (admin only)
 *     tags: [Verify]
 */
// Static routes MUST come before dynamic /:couponCode routes
router.get('/logs', authenticate, verifyController.getScanLogs.bind(verifyController));

/**
 * @swagger
 * /api/verify/check/{couponCode}:
 *   get:
 *     summary: Check coupon status without marking as used
 *     tags: [Verify]
 */
router.get('/check/:couponCode', verifyRateLimiter, verifyController.checkCoupon.bind(verifyController));

/**
 * @swagger
 * /api/verify/{couponCode}:
 *   get:
 *     summary: Verify and use a coupon (QR scan endpoint)
 *     tags: [Verify]
 *     parameters:
 *       - in: path
 *         name: couponCode
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Verification result
 */
router.get('/:couponCode', verifyRateLimiter, verifyController.verifyCoupon.bind(verifyController));

/**
 * @swagger
 * /api/scan:
 *   post:
 *     summary: Scan a coupon via POST (body submission)
 *     tags: [Verify]
 */
router.post('/', verifyRateLimiter, verifyController.scanCoupon.bind(verifyController));

export default router;
