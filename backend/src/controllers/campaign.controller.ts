import { Response, NextFunction } from 'express';
import { campaignService } from '../services/campaign.service';
import { sendSuccess, buildPagination } from '../utils/response';
import { AuthRequest } from '../middlewares/auth.middleware';

export class CampaignController {
  async createCampaign(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const campaign = await campaignService.createCampaign({
        ...req.body,
        createdBy: req.admin!.id,
      });
      sendSuccess(res, campaign, 'Campaign created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async generateCoupons(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { campaignId } = req.body;
      const result = await campaignService.generateCoupons(campaignId);
      sendSuccess(res, result, result.message, 202);
    } catch (error) {
      next(error);
    }
  }

  async getCampaigns(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page = 1, limit = 20, status, search } = req.query;
      const { campaigns, total } = await campaignService.getCampaigns({
        page: Number(page),
        limit: Number(limit),
        status: status as string,
        search: search as string,
      });
      sendSuccess(
        res,
        campaigns,
        'Campaigns retrieved',
        200,
        buildPagination(Number(page), Number(limit), total)
      );
    } catch (error) {
      next(error);
    }
  }

  async getCampaignById(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const campaign = await campaignService.getCampaignById(req.params.id);
      sendSuccess(res, campaign, 'Campaign retrieved');
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const campaign = await campaignService.updateCampaignStatus(
        req.params.id,
        req.body.status
      );
      sendSuccess(res, campaign, 'Campaign status updated');
    } catch (error) {
      next(error);
    }
  }
}

export const campaignController = new CampaignController();
