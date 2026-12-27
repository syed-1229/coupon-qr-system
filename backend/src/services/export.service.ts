import fs from 'fs';
import path from 'path';
import archiver from 'archiver';
import { Coupon } from '../models/Coupon.model';
import { Campaign } from '../models/Campaign.model';
import { env } from '../config/env';
import { createError } from '../middlewares/error.middleware';
import { logger } from '../utils/logger';

export class ExportService {
  /**
   * Streams a ZIP archive of all QR code images for a campaign.
   */
  async streamQRZip(
    campaignId: string,
    outputStream: NodeJS.WritableStream
  ): Promise<void> {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) throw createError('Campaign not found', 404);

    const campaignDir = path.join(
      path.resolve(env.QR_STORAGE_PATH),
      campaign.prefix
    );

    if (!fs.existsSync(campaignDir)) {
      throw createError('No QR codes found for this campaign. Generate them first.', 404);
    }

    const archive = archiver('zip', { zlib: { level: 6 } });
    archive.on('error', (err) => {
      logger.error('Archive error:', err);
      throw err;
    });

    archive.pipe(outputStream);
    archive.directory(campaignDir, campaign.prefix);
    await archive.finalize();
  }

  /**
   * Returns CSV content of all coupons for a campaign.
   */
  async generateCSV(campaignId: string): Promise<string> {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) throw createError('Campaign not found', 404);

    const coupons = await Coupon.find({ campaignId })
      .select('couponCode status qrCodeUrl createdAt usedAt')
      .lean();

    const header = 'Coupon Code,Status,QR Code URL,Created At,Used At';
    const rows = coupons.map(
      (c) =>
        `${c.couponCode},${c.status},${c.qrCodeUrl},${c.createdAt?.toISOString() ?? ''},${
          c.usedAt?.toISOString() ?? ''
        }`
    );

    return [header, ...rows].join('\n');
  }

  /**
   * Returns a basic PDF-style HTML content for printing.
   * In production, use pdfkit or puppeteer for proper PDF generation.
   */
  async generatePDF(campaignId: string): Promise<Buffer> {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) throw createError('Campaign not found', 404);

    const coupons = await Coupon.find({ campaignId, status: 'unused' })
      .select('couponCode qrCodeUrl')
      .limit(1000)
      .lean();

    // Using PDFKit for basic PDF
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const PDFDocument = require('pdfkit') as typeof import('pdfkit');
    const doc = new PDFDocument({ autoFirstPage: true });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk: Buffer) => chunks.push(chunk));

    doc.fontSize(18).text(`${campaign.name} - Coupon Sheet`, { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
    doc.moveDown(2);

    coupons.forEach((c, idx) => {
      doc.fontSize(12).text(`${idx + 1}. ${c.couponCode}`);
    });

    doc.end();

    await new Promise<void>((resolve) => doc.on('end', resolve));
    return Buffer.concat(chunks);
  }
}

export const exportService = new ExportService();
