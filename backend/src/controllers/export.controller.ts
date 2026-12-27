import { Response, NextFunction } from 'express';
import { exportService } from '../services/export.service';
import { AuthRequest } from '../middlewares/auth.middleware';
import { sendError } from '../utils/response';
import { Campaign } from '../models/Campaign.model';

export class ExportController {
  async downloadQRZip(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { campaignId } = req.query;
      if (!campaignId) {
        sendError(res, 'campaignId is required', 400);
        return;
      }

      const campaign = await Campaign.findById(campaignId as string).lean();
      if (!campaign) {
        sendError(res, 'Campaign not found', 404);
        return;
      }

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${campaign.name}-QRCodes.zip"`
      );

      await exportService.streamQRZip(campaignId as string, res);
    } catch (error) {
      next(error);
    }
  }

  async downloadCSV(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { campaignId } = req.query;
      if (!campaignId) {
        sendError(res, 'campaignId is required', 400);
        return;
      }

      const campaign = await Campaign.findById(campaignId as string).lean();
      if (!campaign) {
        sendError(res, 'Campaign not found', 404);
        return;
      }

      const csv = await exportService.generateCSV(campaignId as string);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${campaign.name}-coupons.csv"`
      );
      res.send(csv);
    } catch (error) {
      next(error);
    }
  }

  async downloadPDF(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { campaignId } = req.query;
      if (!campaignId) {
        sendError(res, 'campaignId is required', 400);
        return;
      }

      const campaign = await Campaign.findById(campaignId as string).lean();
      if (!campaign) {
        sendError(res, 'Campaign not found', 404);
        return;
      }

      const pdfBuffer = await exportService.generatePDF(campaignId as string);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${campaign.name}-coupons.pdf"`
      );
      res.send(pdfBuffer);
    } catch (error) {
      next(error);
    }
  }
}

export const exportController = new ExportController();
