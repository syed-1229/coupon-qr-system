import { Request, Response, NextFunction } from 'express';
import { verifyService } from '../services/verify.service';
import { sendSuccess, buildPagination } from '../utils/response';
import { AuthRequest } from '../middlewares/auth.middleware';

export class VerifyController {
  /**
   * GET /api/verify/:couponCode
   * Verifies a coupon (marks as used on valid scan).
   */
  async verifyCoupon(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { couponCode } = req.params;
      const context = {
        ipAddress: req.ip || req.socket.remoteAddress || 'unknown',
        deviceInfo: req.headers['user-agent'] || 'Unknown',
      };

      const result = await verifyService.verifyCoupon(couponCode, context);
      const statusCode = result.valid ? 200 : 200; // Always 200 with valid/invalid flag
      sendSuccess(res, result, result.message, statusCode);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/scan
   * Scans a coupon (same as verify but accepts body).
   */
  async scanCoupon(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { couponCode } = req.body;
      const context = {
        ipAddress: req.ip || req.socket.remoteAddress || 'unknown',
        deviceInfo: req.headers['user-agent'] || 'Unknown',
      };

      const result = await verifyService.verifyCoupon(couponCode, context);
      sendSuccess(res, result, result.message);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/check/:couponCode
   * Check-only verify (does NOT mark as used — for manual lookup).
   */
  async checkCoupon(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { couponCode } = req.params;
      const result = await verifyService.checkCoupon(couponCode);
      sendSuccess(res, result, result.message);
    } catch (error) {
      next(error);
    }
  }

  async getScanLogs(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page = 1, limit = 50, valid, couponCode, ipAddress } = req.query;
      const { logs, total } = await verifyService.getScanLogs({
        page: Number(page),
        limit: Number(limit),
        valid: valid !== undefined ? valid === 'true' : undefined,
        couponCode: couponCode as string,
        ipAddress: ipAddress as string,
      });
      sendSuccess(
        res,
        logs,
        'Scan logs retrieved',
        200,
        buildPagination(Number(page), Number(limit), total)
      );
    } catch (error) {
      next(error);
    }
  }
}

export const verifyController = new VerifyController();
