import { Router } from 'express';
import { adminController } from '../controllers/admin.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { authRateLimiter } from '../middlewares/rateLimiter.middleware';
import { loginSchema, createAdminSchema } from '../validators/admin.validator';

const router = Router();

/**
 * @swagger
 * /api/admin/login:
 *   post:
 *     summary: Admin login
 *     tags: [Admin]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 */
router.post('/login', authRateLimiter, validate(loginSchema), adminController.login.bind(adminController));

router.get('/profile', authenticate, adminController.getProfile.bind(adminController));

router.get('/dashboard/stats', authenticate, adminController.getDashboardStats.bind(adminController));

router.post(
  '/create',
  authenticate,
  authorize('superadmin'),
  validate(createAdminSchema),
  adminController.createAdmin.bind(adminController)
);

export default router;
