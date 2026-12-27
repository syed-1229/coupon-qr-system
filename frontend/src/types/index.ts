// ─── Admin ──────────────────────────────────────────────────────────────────

export interface Admin {
  _id: string;
  email: string;
  role: 'superadmin' | 'admin' | 'viewer';
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  admin: Admin;
}

// ─── Campaign ────────────────────────────────────────────────────────────────

export type CampaignStatus = 'pending' | 'generating' | 'active' | 'paused' | 'expired';

export interface Campaign {
  _id: string;
  name: string;
  prefix: string;
  totalCoupons: number;
  startNumber: number;
  generatedCount: number;
  status: CampaignStatus;
  description?: string;
  expiresAt?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  stats?: CampaignStats;
}

export interface CampaignStats {
  used: number;
  unused: number;
  expired: number;
  blocked: number;
}

export interface CreateCampaignPayload {
  name: string;
  prefix: string;
  totalCoupons: number;
  startNumber?: number;
  description?: string;
  expiresAt?: string;
}

// ─── Coupon ──────────────────────────────────────────────────────────────────

export type CouponStatus = 'unused' | 'used' | 'expired' | 'blocked';

export interface Coupon {
  _id: string;
  couponCode: string;
  campaignId: string | { _id: string; name: string; prefix: string };
  qrCodeUrl: string;
  status: CouponStatus;
  usedAt?: string;
  usedByIp?: string;
  createdAt: string;
}

// ─── Verification ────────────────────────────────────────────────────────────

export interface VerifyResult {
  valid: boolean;
  message: string;
  status?: CouponStatus;
  couponCode?: string;
  campaignName?: string;
  usedAt?: string;
}

// ─── Scan Log ────────────────────────────────────────────────────────────────

export interface ScanLog {
  _id: string;
  couponCode: string;
  scanTime: string;
  ipAddress: string;
  deviceInfo: string;
  valid: boolean;
  reason?: string;
}

// ─── Dashboard ───────────────────────────────────────────────────────────────

export interface DashboardStats {
  totalCoupons: number;
  usedCoupons: number;
  unusedCoupons: number;
  expiredCoupons: number;
  blockedCoupons: number;
  totalCampaigns: number;
  invalidScans: number;
  totalScans: number;
  remainingCoupons: number;
}

// ─── API Response ────────────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  pagination?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: PaginationMeta;
}
