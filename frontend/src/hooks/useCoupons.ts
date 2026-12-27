import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { couponService } from '../services/coupon.service';

export const COUPON_KEYS = {
  all: ['coupons'] as const,
  list: (params: object) => [...COUPON_KEYS.all, 'list', params] as const,
  detail: (id: string) => [...COUPON_KEYS.all, 'detail', id] as const,
  stats: (campaignId?: string) => [...COUPON_KEYS.all, 'stats', campaignId] as const,
};

export function useCoupons(params?: {
  page?: number;
  limit?: number;
  status?: string;
  campaignId?: string;
  search?: string;
}) {
  return useQuery({
    queryKey: COUPON_KEYS.list(params || {}),
    queryFn: () => couponService.getCoupons(params),
    staleTime: 15_000,
  });
}

export function useCouponStats(campaignId?: string) {
  return useQuery({
    queryKey: COUPON_KEYS.stats(campaignId),
    queryFn: () => couponService.getCouponStats(campaignId),
    staleTime: 60_000,
  });
}

export function useBlockCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => couponService.blockCoupon(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: COUPON_KEYS.all });
      toast.success('Coupon blocked successfully');
    },
  });
}
