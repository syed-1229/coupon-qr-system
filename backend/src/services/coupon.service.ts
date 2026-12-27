import mongoose from 'mongoose';
import { Coupon, ICoupon } from '../models/Coupon.model';
import { createError } from '../middlewares/error.middleware';

export interface CouponListQuery {
  page?: number;
  limit?: number;
  status?: string;
  campaignId?: string;
  search?: string;
}

export class CouponService {
  async getCoupons(query: CouponListQuery): Promise<{
    coupons: ICoupon[];
    total: number;
  }> {
    const page = Math.max(1, query.page || 1);
    const limit = Math.min(500, query.limit || 50);
    const skip = (page - 1) * limit;

    const filter: mongoose.FilterQuery<ICoupon> = {};
    if (query.status) filter.status = query.status;
    if (query.campaignId) {
      if (!mongoose.Types.ObjectId.isValid(query.campaignId)) {
        throw createError('Invalid campaign ID', 400);
      }
      filter.campaignId = new mongoose.Types.ObjectId(query.campaignId);
    }
    if (query.search) {
      filter.couponCode = { $regex: `^${query.search.toUpperCase()}` };
    }

    const [coupons, total] = await Promise.all([
      Coupon.find(filter)
        .populate('campaignId', 'name prefix')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Coupon.countDocuments(filter),
    ]);

    return { coupons: coupons as unknown as ICoupon[], total };
  }

  async getCouponById(id: string): Promise<ICoupon> {
    const coupon = await Coupon.findById(id).populate('campaignId', 'name prefix');
    if (!coupon) throw createError('Coupon not found', 404);
    return coupon;
  }

  async getCouponByCode(code: string): Promise<ICoupon | null> {
    return Coupon.findOne({ couponCode: code.toUpperCase() })
      .populate('campaignId', 'name prefix expiresAt')
      .lean() as Promise<ICoupon | null>;
  }

  async updateCouponStatus(
    id: string,
    status: ICoupon['status']
  ): Promise<ICoupon> {
    const coupon = await Coupon.findByIdAndUpdate(
      id,
      { status, ...(status === 'used' ? { usedAt: new Date() } : {}) },
      { new: true }
    );
    if (!coupon) throw createError('Coupon not found', 404);
    return coupon;
  }

  async blockCoupon(id: string): Promise<ICoupon> {
    return this.updateCouponStatus(id, 'blocked');
  }

  async getCouponStats(campaignId?: string): Promise<Record<string, number>> {
    if (campaignId && !mongoose.Types.ObjectId.isValid(campaignId)) {
      throw createError('Invalid campaign ID', 400);
    }
    const match = campaignId
      ? { campaignId: new mongoose.Types.ObjectId(campaignId) }
      : {};

    const stats = await Coupon.aggregate([
      { $match: match },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const result: Record<string, number> = {
      unused: 0,
      used: 0,
      expired: 0,
      blocked: 0,
      total: 0,
    };

    stats.forEach(({ _id, count }) => {
      result[_id as string] = count;
      result.total += count;
    });

    return result;
  }
}

export const couponService = new CouponService();
