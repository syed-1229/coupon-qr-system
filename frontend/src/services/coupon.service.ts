import api from './api';
import { Coupon, PaginationMeta } from '../types';

export interface CouponsResponse {
  coupons: Coupon[];
  pagination: PaginationMeta;
}

export const couponService = {
  async getCoupons(params?: {
    page?: number;
    limit?: number;
    status?: string;
    campaignId?: string;
    search?: string;
  }): Promise<CouponsResponse> {
    const { data } = await api.get<{ data: Coupon[]; pagination: PaginationMeta }>(
      '/coupons',
      { params }
    );
    return { coupons: data.data || [], pagination: data.pagination! };
  },

  async getCouponById(id: string): Promise<Coupon> {
    const { data } = await api.get<{ data: Coupon }>(`/coupons/${id}`);
    return data.data!;
  },

  async getCouponStats(campaignId?: string): Promise<Record<string, number>> {
    const { data } = await api.get<{ data: Record<string, number> }>('/coupons/stats', {
      params: campaignId ? { campaignId } : {},
    });
    return data.data || {};
  },

  async getQRPreview(couponCode: string): Promise<{ dataUrl: string; couponCode: string }> {
    const { data } = await api.get<{ data: { dataUrl: string; couponCode: string } }>(
      `/coupons/qr-preview/${couponCode}`
    );
    return data.data!;
  },

  async blockCoupon(id: string): Promise<Coupon> {
    const { data } = await api.patch<{ data: Coupon }>(`/coupons/${id}/block`);
    return data.data!;
  },

  getDownloadUrl(type: 'qr' | 'csv' | 'pdf', campaignId: string): string {
    const token = localStorage.getItem('auth_token');
    const base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return `${base}/export/${type}?campaignId=${campaignId}&token=${token}`;
  },
};
