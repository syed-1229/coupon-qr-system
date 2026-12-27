import { Router } from 'express';
import { exportController } from '../controllers/export.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

/**
 * @swagger
 * /api/export/qr:
 *   get:
 *     summary: Download ZIP of QR code images for a campaign
 *     tags: [Export]
 */
router.get('/qr', exportController.downloadQRZip.bind(exportController));

/**
 * @swagger
 * /api/export/csv:
 *   get:
 *     summary: Download CSV list of coupons for a campaign
 *     tags: [Export]
 */
router.get('/csv', exportController.downloadCSV.bind(exportController));

/**
 * @swagger
 * /api/export/pdf:
 *   get:
 *     summary: Download PDF coupon sheet for a campaign
 *     tags: [Export]
 */
router.get('/pdf', exportController.downloadPDF.bind(exportController));

export default router;
