import jwt from 'jsonwebtoken';
import { Admin, IAdmin } from '../models/Admin.model';
import { env } from '../config/env';
import { createError } from '../middlewares/error.middleware';

export interface LoginResult {
  token: string;
  admin: Omit<IAdmin, 'password'>;
}

export class AdminService {
  async login(email: string, password: string): Promise<LoginResult> {
    const admin = await Admin.findOne({ email }).select('+password');
    if (!admin) throw createError('Invalid email or password', 401);
    if (!admin.isActive) throw createError('Account is deactivated', 403);

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) throw createError('Invalid email or password', 401);

    // Update last login
    admin.lastLogin = new Date();
    await admin.save();

    const token = jwt.sign(
      { id: admin._id, email: admin.email, role: admin.role },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions
    );

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const adminObj = admin.toJSON() as any;
    return { token, admin: adminObj };
  }

  async createAdmin(
    email: string,
    password: string,
    role: 'superadmin' | 'admin' | 'viewer' = 'admin'
  ): Promise<IAdmin> {
    const exists = await Admin.findOne({ email });
    if (exists) throw createError('Admin with this email already exists', 409);

    return Admin.create({ email, password, role });
  }

  async getProfile(adminId: string): Promise<IAdmin> {
    const admin = await Admin.findById(adminId);
    if (!admin) throw createError('Admin not found', 404);
    return admin;
  }

  async getDashboardStats(): Promise<Record<string, number>> {
    const { Coupon } = await import('../models/Coupon.model');
    const { Campaign } = await import('../models/Campaign.model');
    const { ScanLog } = await import('../models/ScanLog.model');

    const [
      totalCoupons,
      usedCoupons,
      unusedCoupons,
      expiredCoupons,
      blockedCoupons,
      totalCampaigns,
      invalidScans,
      totalScans,
    ] = await Promise.all([
      Coupon.countDocuments(),
      Coupon.countDocuments({ status: 'used' }),
      Coupon.countDocuments({ status: 'unused' }),
      Coupon.countDocuments({ status: 'expired' }),
      Coupon.countDocuments({ status: 'blocked' }),
      Campaign.countDocuments(),
      ScanLog.countDocuments({ valid: false }),
      ScanLog.countDocuments(),
    ]);

    return {
      totalCoupons,
      usedCoupons,
      unusedCoupons,
      expiredCoupons,
      blockedCoupons,
      totalCampaigns,
      invalidScans,
      totalScans,
      remainingCoupons: unusedCoupons,
    };
  }
}

export const adminService = new AdminService();
