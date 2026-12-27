import api from './api';
import { VerifyResult, ScanLog, PaginationMeta } from '../types';

export const verifyService = {
  async checkCoupon(couponCode: string): Promise<VerifyResult> {
    const { data } = await api.get<{ data: VerifyResult }>(
      `/verify/check/${encodeURIComponent(couponCode.toUpperCase())}`
    );
    return data.data!;
  },

  async verifyCoupon(couponCode: string): Promise<VerifyResult> {
    const { data } = await api.get<{ data: VerifyResult }>(
      `/verify/${encodeURIComponent(couponCode.toUpperCase())}`
    );
    return data.data!;
  },

  async scanCoupon(couponCode: string): Promise<VerifyResult> {
    const { data } = await api.post<{ data: VerifyResult }>('/scan', { couponCode });
    return data.data!;
  },

  async getScanLogs(params?: {
    page?: number;
    limit?: number;
    valid?: boolean;
    couponCode?: string;
  }): Promise<{ logs: ScanLog[]; pagination: PaginationMeta }> {
    const { data } = await api.get<{ data: ScanLog[]; pagination: PaginationMeta }>(
      '/verify/logs',
      { params }
    );
    return { logs: data.data || [], pagination: data.pagination! };
  },
};
