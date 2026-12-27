import QRCode from 'qrcode';
import path from 'path';
import fs from 'fs';
import { env } from '../config/env';
import { logger } from '../utils/logger';

export class QRService {
  private storagePath: string;

  constructor() {
    this.storagePath = path.resolve(env.QR_STORAGE_PATH);
    this.ensureStorageDirectory();
  }

  private ensureStorageDirectory(): void {
    if (!fs.existsSync(this.storagePath)) {
      fs.mkdirSync(this.storagePath, { recursive: true });
      logger.info(`QR storage directory created: ${this.storagePath}`);
    }
  }

  /**
   * Generates a QR code PNG file for a given coupon code.
   * Returns the file path and a public URL.
   */
  async generateQRCode(
    couponCode: string,
    campaignSubdir: string
  ): Promise<{ filePath: string; url: string }> {
    const campaignDir = path.join(this.storagePath, campaignSubdir);
    if (!fs.existsSync(campaignDir)) {
      fs.mkdirSync(campaignDir, { recursive: true });
    }

    const fileName = `${couponCode}.png`;
    const filePath = path.join(campaignDir, fileName);
    const verifyUrl = `${env.QR_BASE_URL}/${couponCode}`;

    await QRCode.toFile(filePath, verifyUrl, {
      errorCorrectionLevel: 'H',
      type: 'png',
      width: 300,
      margin: 2,
      color: {
        dark: '#1a1a2e',
        light: '#ffffff',
      },
    });

    // Relative URL for serving
    const url = `/uploads/qrcodes/${campaignSubdir}/${fileName}`;
    return { filePath, url };
  }

  /**
   * Generates QR code as a base64 data URL (for API preview).
   */
  async generateQRDataUrl(couponCode: string): Promise<string> {
    const verifyUrl = `${env.QR_BASE_URL}/${couponCode}`;
    return QRCode.toDataURL(verifyUrl, {
      errorCorrectionLevel: 'H',
      width: 300,
      margin: 2,
    });
  }

  /**
   * Returns the absolute file path for a coupon's QR code.
   */
  getQRFilePath(couponCode: string, campaignSubdir: string): string {
    return path.join(this.storagePath, campaignSubdir, `${couponCode}.png`);
  }

  /**
   * Checks if a QR file exists on disk.
   */
  qrExists(couponCode: string, campaignSubdir: string): boolean {
    return fs.existsSync(this.getQRFilePath(couponCode, campaignSubdir));
  }
}

export const qrService = new QRService();
