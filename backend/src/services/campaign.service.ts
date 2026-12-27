import mongoose from 'mongoose';
import { Campaign, ICampaign } from '../models/Campaign.model';
import { Coupon } from '../models/Coupon.model';
import { createError } from '../middlewares/error.middleware';
import { qrGenerationQueue } from '../jobs/queue';
import { logger } from '../utils/logger';

export interface CreateCampaignDto {
  name: string;
  prefix: string;
  totalCoupons: number;
  startNumber?: number;
  description?: string;
  expiresAt?: Date;
  createdBy: string;
}

export interface CampaignListQuery {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}

export class CampaignService {
  async createCampaign(dto: CreateCampaignDto): Promise<ICampaign> {
    // Check that prefix is not already in use by another campaign
    const existing = await Campaign.findOne({
      prefix: dto.prefix.toUpperCase(),
    });
    if (existing) {
      throw createError(`Campaign with prefix "${dto.prefix}" already exists`, 409);
    }

    const campaign = await Campaign.create({
      ...dto,
      prefix: dto.prefix.toUpperCase(),
      status: 'pending',
    });

    logger.info(`Campaign created: ${campaign.name} (${campaign.prefix})`);
    return campaign;
  }

  async generateCoupons(campaignId: string): Promise<{ jobId: string; message: string }> {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) throw createError('Campaign not found', 404);

    if (campaign.status === 'generating') {
      throw createError('Coupon generation already in progress', 409);
    }
    if (campaign.status === 'active' && campaign.generatedCount >= campaign.totalCoupons) {
      throw createError('Coupons already fully generated for this campaign', 409);
    }

    // Mark campaign as generating
    campaign.status = 'generating';
    await campaign.save();

    // Enqueue background job
    const job = await qrGenerationQueue.add(
      'generate-qr',
      { campaignId: campaign._id.toString() },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: 50,
        removeOnFail: 20,
      }
    );

    logger.info(`QR generation job queued for campaign ${campaign.name}: job ${job.id}`);
    return {
      jobId: job.id ?? 'unknown',
      message: `QR code generation started for ${campaign.totalCoupons} coupons`,
    };
  }

  async getCampaigns(query: CampaignListQuery): Promise<{
    campaigns: ICampaign[];
    total: number;
  }> {
    const page = Math.max(1, query.page || 1);
    const limit = Math.min(100, query.limit || 20);
    const skip = (page - 1) * limit;

    const filter: mongoose.FilterQuery<ICampaign> = {};
    if (query.status) filter.status = query.status;
    if (query.search) {
      filter.$or = [
        { name: { $regex: query.search, $options: 'i' } },
        { prefix: { $regex: query.search, $options: 'i' } },
      ];
    }

    const [campaigns, total] = await Promise.all([
      Campaign.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Campaign.countDocuments(filter),
    ]);

    return { campaigns: campaigns as unknown as ICampaign[], total };
  }

  async getCampaignById(id: string): Promise<ICampaign & { stats: Record<string, number> }> {
    const campaign = await Campaign.findById(id).lean();
    if (!campaign) throw createError('Campaign not found', 404);

    const [used, unused, expired, blocked] = await Promise.all([
      Coupon.countDocuments({ campaignId: id, status: 'used' }),
      Coupon.countDocuments({ campaignId: id, status: 'unused' }),
      Coupon.countDocuments({ campaignId: id, status: 'expired' }),
      Coupon.countDocuments({ campaignId: id, status: 'blocked' }),
    ]);

    const withStats = { ...campaign, stats: { used, unused, expired, blocked } };
    return withStats as unknown as ICampaign & { stats: Record<string, number> };
  }

  async updateCampaignStatus(
    id: string,
    status: ICampaign['status']
  ): Promise<ICampaign> {
    const campaign = await Campaign.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );
    if (!campaign) throw createError('Campaign not found', 404);
    return campaign;
  }
}

export const campaignService = new CampaignService();
