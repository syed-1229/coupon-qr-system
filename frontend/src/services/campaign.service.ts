import api from './api';
import { Campaign, CreateCampaignPayload, PaginationMeta } from '../types';

export interface CampaignsResponse {
  campaigns: Campaign[];
  pagination: PaginationMeta;
}

export const campaignService = {
  async getCampaigns(params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }): Promise<CampaignsResponse> {
    const { data } = await api.get<{
      data: Campaign[];
      pagination: PaginationMeta;
    }>('/campaign', { params });
    return { campaigns: data.data || [], pagination: data.pagination! };
  },

  async getCampaignById(id: string): Promise<Campaign> {
    const { data } = await api.get<{ data: Campaign }>(`/campaign/${id}`);
    return data.data!;
  },

  async createCampaign(payload: CreateCampaignPayload): Promise<Campaign> {
    const { data } = await api.post<{ data: Campaign }>('/campaign', payload);
    return data.data!;
  },

  async generateCoupons(campaignId: string): Promise<{ jobId: string; message: string }> {
    const { data } = await api.post<{ data: { jobId: string; message: string } }>(
      '/campaign/generate-coupons',
      { campaignId }
    );
    return data.data!;
  },

  async updateStatus(
    id: string,
    status: Campaign['status']
  ): Promise<Campaign> {
    const { data } = await api.patch<{ data: Campaign }>(`/campaign/${id}/status`, { status });
    return data.data!;
  },
};
