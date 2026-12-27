import { Response, NextFunction } from 'express';
import { couponService } from '../services/coupon.service';
import { sendSuccess, buildPagination } from '../utils/response';
import { AuthRequest } from '../middlewares/auth.middleware';
import { qrService } from '../services/qr.service';

export class CouponController {
  async getCoupons(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page = 1, limit = 50, status, campaignId, search } = req.query;
      const { coupons, total } = await couponService.getCoupons({
        page: Number(page),
        limit: Number(limit),
        status: status as string,
        campaignId: campaignId as string,
        search: search as string,
      });
      sendSuccess(
        res,
        coupons,
        'Coupons retrieved',
        200,
        buildPagination(Number(page), Number(limit), total)
      );
    } catch (error) {
      next(error);
    }
  }

  async getCouponById(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const coupon = await couponService.getCouponById(req.params.id);
      sendSuccess(res, coupon, 'Coupon retrieved');
    } catch (error) {
      next(error);
    }
  }

  async blockCoupon(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const coupon = await couponService.blockCoupon(req.params.id);
      sendSuccess(res, coupon, 'Coupon blocked');
    } catch (error) {
      next(error);
    }
  }

  async getCouponStats(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { campaignId } = req.query;
      const stats = await couponService.getCouponStats(campaignId as string);
      sendSuccess(res, stats, 'Coupon stats retrieved');
    } catch (error) {
      next(error);
    }
  }

  async getQRPreview(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { couponCode } = req.params;
      const dataUrl = await qrService.generateQRDataUrl(couponCode.toUpperCase());
      sendSuccess(res, { dataUrl, couponCode: couponCode.toUpperCase() }, 'QR preview generated');
    } catch (error) {
      next(error);
    }
  }
}

export const couponController = new CouponController();
