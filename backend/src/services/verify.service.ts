import { Coupon } from '../models/Coupon.model';
import { Campaign } from '../models/Campaign.model';
import { ScanLog } from '../models/ScanLog.model';
import { isValidCouponFormat } from '../utils/codeGenerator';
import { logger } from '../utils/logger';

export interface VerifyResult {
  valid: boolean;
  message: string;
  status?: string;
  couponCode?: string;
  campaignName?: string;
  usedAt?: Date;
}

export interface ScanContext {
  ipAddress: string;
  deviceInfo: string;
}

const FRAUD_THRESHOLD = 20; // Invalid attempts from same IP within window
const FRAUD_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

export class VerifyService {
  async verifyCoupon(
    couponCode: string,
    context: ScanContext
  ): Promise<VerifyResult> {
    const code = couponCode.toUpperCase().trim();

    // Basic format validation
    if (!isValidCouponFormat(code)) {
      await this.logScan(code, null, context, false, 'Invalid format');
      return { valid: false, message: 'Invalid coupon format' };
    }

    // Fraud detection: check IP for suspicious activity
    const isSuspicious = await this.checkFraudulentActivity(context.ipAddress);
    if (isSuspicious) {
      logger.warn(`Suspicious activity detected from IP: ${context.ipAddress}`);
      await this.logScan(code, null, context, false, 'Suspicious activity blocked');
      return { valid: false, message: 'Request blocked due to suspicious activity' };
    }

    // Look up coupon
    const coupon = await Coupon.findOne({ couponCode: code })
      .populate<{ campaignId: { name: string; expiresAt?: Date; status: string } }>(
        'campaignId',
        'name expiresAt status'
      )
      .lean();

    if (!coupon) {
      await this.logScan(code, null, context, false, 'Coupon not found');
      return { valid: false, message: 'Coupon not recognized' };
    }

    const campaign = coupon.campaignId as { name: string; expiresAt?: Date; status: string };

    // Check campaign status
    if (campaign.status === 'paused' || campaign.status === 'expired') {
      await this.logScan(code, coupon._id?.toString() ?? null, context, false, 'Campaign inactive');
      return { valid: false, message: 'This campaign is no longer active' };
    }

    // Check coupon status
    if (coupon.status === 'used') {
      await this.logScan(code, coupon._id?.toString() ?? null, context, false, 'Already used');
      return {
        valid: false,
        message: 'Coupon has already been used',
        status: 'used',
        couponCode: code,
        usedAt: coupon.usedAt,
      };
    }

    if (coupon.status === 'blocked') {
      await this.logScan(code, coupon._id?.toString() ?? null, context, false, 'Blocked');
      return { valid: false, message: 'This coupon has been blocked' };
    }

    if (coupon.status === 'expired') {
      await this.logScan(code, coupon._id?.toString() ?? null, context, false, 'Expired');
      return { valid: false, message: 'This coupon has expired' };
    }

    // Check campaign expiry
    if (campaign.expiresAt && new Date() > new Date(campaign.expiresAt)) {
      // Mark coupon as expired
      await Coupon.findByIdAndUpdate(coupon._id, { status: 'expired' });
      await this.logScan(code, coupon._id?.toString() ?? null, context, false, 'Campaign expired');
      return { valid: false, message: 'Campaign has expired' };
    }

    // Valid! Mark as used
    await Coupon.findByIdAndUpdate(coupon._id, {
      status: 'used',
      usedAt: new Date(),
      usedByIp: context.ipAddress,
    });

    await this.logScan(code, coupon._id?.toString() ?? null, context, true, 'Valid');

    return {
      valid: true,
      message: 'Coupon is valid and has been marked as used',
      status: 'unused', // was unused before scan
      couponCode: code,
      campaignName: campaign.name,
    };
  }

  /**
   * Check-only verify (does NOT mark coupon as used — for manual lookup).
   */
  async checkCoupon(couponCode: string): Promise<VerifyResult> {
    const code = couponCode.toUpperCase().trim();

    if (!isValidCouponFormat(code)) {
      return { valid: false, message: 'Invalid coupon format' };
    }

    const coupon = await Coupon.findOne({ couponCode: code })
      .populate<{ campaignId: { name: string } }>('campaignId', 'name')
      .lean();

    if (!coupon) return { valid: false, message: 'Coupon not recognized' };

    const isValid = coupon.status === 'unused';
    return {
      valid: isValid,
      message: isValid
        ? 'Coupon is valid and unused'
        : `Coupon status: ${coupon.status}`,
      status: coupon.status,
      couponCode: code,
      campaignName: (coupon.campaignId as { name: string })?.name,
      usedAt: coupon.usedAt,
    };
  }

  private async logScan(
    couponCode: string,
    _couponId: string | null,
    context: ScanContext,
    valid: boolean,
    reason: string
  ): Promise<void> {
    try {
      await ScanLog.create({
        couponCode,
        ipAddress: context.ipAddress,
        deviceInfo: context.deviceInfo,
        valid,
        reason,
        scanTime: new Date(),
      });
    } catch (err) {
      logger.error('Failed to save scan log:', err);
    }
  }

  private async checkFraudulentActivity(ipAddress: string): Promise<boolean> {
    const windowStart = new Date(Date.now() - FRAUD_WINDOW_MS);
    const invalidCount = await ScanLog.countDocuments({
      ipAddress,
      valid: false,
      scanTime: { $gte: windowStart },
    });
    return invalidCount >= FRAUD_THRESHOLD;
  }

  async getScanLogs(filters: {
    page?: number;
    limit?: number;
    valid?: boolean;
    couponCode?: string;
    ipAddress?: string;
  }): Promise<{ logs: unknown[]; total: number }> {
    const page = Math.max(1, filters.page || 1);
    const limit = Math.min(200, filters.limit || 50);
    const skip = (page - 1) * limit;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: Record<string, any> = {};
    if (filters.valid !== undefined) filter.valid = filters.valid;
    if (filters.couponCode) filter.couponCode = filters.couponCode.toUpperCase();
    if (filters.ipAddress) filter.ipAddress = filters.ipAddress;

    const [logs, total] = await Promise.all([
      ScanLog.find(filter).sort({ scanTime: -1 }).skip(skip).limit(limit).lean(),
      ScanLog.countDocuments(filter),
    ]);

    return { logs, total };
  }
}

export const verifyService = new VerifyService();
