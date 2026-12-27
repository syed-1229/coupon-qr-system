import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { campaignService } from '../services/campaign.service';
import { CreateCampaignPayload, Campaign } from '../types';

export const CAMPAIGN_KEYS = {
  all: ['campaigns'] as const,
  list: (params: object) => [...CAMPAIGN_KEYS.all, 'list', params] as const,
  detail: (id: string) => [...CAMPAIGN_KEYS.all, 'detail', id] as const,
};

export function useCampaigns(params?: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}) {
  return useQuery({
    queryKey: CAMPAIGN_KEYS.list(params || {}),
    queryFn: () => campaignService.getCampaigns(params),
    staleTime: 30_000,
  });
}

export function useCampaign(id: string) {
  return useQuery({
    queryKey: CAMPAIGN_KEYS.detail(id),
    queryFn: () => campaignService.getCampaignById(id),
    enabled: !!id,
  });
}

export function useCreateCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateCampaignPayload) => campaignService.createCampaign(payload),
    onSuccess: (campaign) => {
      queryClient.invalidateQueries({ queryKey: CAMPAIGN_KEYS.all });
      toast.success(`Campaign "${campaign.name}" created!`);
    },
  });
}

export function useGenerateCoupons() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (campaignId: string) => campaignService.generateCoupons(campaignId),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: CAMPAIGN_KEYS.all });
      toast.success(result.message);
    },
  });
}

export function useUpdateCampaignStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Campaign['status'] }) =>
      campaignService.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CAMPAIGN_KEYS.all });
      toast.success('Campaign status updated');
    },
  });
}
