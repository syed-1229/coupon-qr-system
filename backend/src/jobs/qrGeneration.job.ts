/**
 * BullMQ Worker: QR Code Generation
 *
 * Processes coupon generation jobs from the queue.
 * Generates coupon codes in batches, inserts to MongoDB,
 * then generates QR code PNG files for each coupon.
 */
import { Worker, Job } from 'bullmq';
import mongoose from 'mongoose';
import { getRedisConnectionOptions } from '../config/redis';
import { connectDatabase } from '../config/database';
import { Campaign } from '../models/Campaign.model';
import { Coupon } from '../models/Coupon.model';
import { qrService } from '../services/qr.service';
import { generateCouponCodes, chunkArray } from '../utils/codeGenerator';
import { logger } from '../utils/logger';
import { env } from '../config/env';

const DB_INSERT_BATCH_SIZE = 500;  // Insert 500 coupons per MongoDB batch
const QR_GENERATE_BATCH_SIZE = 50; // Generate 50 QR images concurrently

interface QRJobData {
  campaignId: string;
}

async function processQRGenerationJob(job: Job<QRJobData>): Promise<void> {
  const { campaignId } = job.data;
  logger.info(`[Job ${job.id}] Starting QR generation for campaign: ${campaignId}`);

  const campaign = await Campaign.findById(campaignId);
  if (!campaign) {
    throw new Error(`Campaign ${campaignId} not found`);
  }

  try {
    // Step 1: Generate all coupon codes
    const allCodes = generateCouponCodes(
      campaign.prefix,
      campaign.startNumber,
      campaign.totalCoupons
    );

    logger.info(`[Job ${job.id}] Generated ${allCodes.length} coupon codes`);

    // Step 2: Insert coupons into MongoDB in batches (avoid memory overload)
    const codeChunks = chunkArray(allCodes, DB_INSERT_BATCH_SIZE);
    let insertedTotal = 0;

    for (const chunk of codeChunks) {
      const couponDocs = chunk.map((code) => ({
        couponCode: code,
        campaignId: new mongoose.Types.ObjectId(campaignId),
        status: 'unused' as const,
        qrCodeUrl: '',
      }));

      try {
        await Coupon.insertMany(couponDocs, {
          ordered: false, // Continue on duplicate errors
          lean: true,
        });
        insertedTotal += chunk.length;
      } catch (err: unknown) {
        // BulkWriteError: skip duplicate keys silently
        if ((err as { code?: number }).code === 11000) {
          const result = err as { insertedCount?: number };
          insertedTotal += result.insertedCount || 0;
          logger.warn(`[Job ${job.id}] Skipped duplicate codes in batch`);
        } else {
          throw err;
        }
      }

      // Update progress
      const progress = Math.round((insertedTotal / allCodes.length) * 50);
      await job.updateProgress(progress);
    }

    logger.info(`[Job ${job.id}] Inserted ${insertedTotal} coupons into DB`);

    // Step 3: Generate QR code files in batches
    const coupons = await Coupon.find({ campaignId }).select('couponCode').lean();
    const qrChunks = chunkArray(coupons, QR_GENERATE_BATCH_SIZE);
    let qrGeneratedTotal = 0;

    for (const chunk of qrChunks) {
      await Promise.all(
        chunk.map(async (coupon) => {
          try {
            const { url } = await qrService.generateQRCode(
              coupon.couponCode,
              campaign.prefix
            );
            await Coupon.findByIdAndUpdate(coupon._id, { qrCodeUrl: url });
            qrGeneratedTotal++;
          } catch (err) {
            logger.error(`Failed to generate QR for ${coupon.couponCode}:`, err);
          }
        })
      );

      const progress = 50 + Math.round((qrGeneratedTotal / coupons.length) * 50);
      await job.updateProgress(Math.min(99, progress));
    }

    // Step 4: Mark campaign as active
    campaign.status = 'active';
    campaign.generatedCount = insertedTotal;
    await campaign.save();

    await job.updateProgress(100);
    logger.info(
      `[Job ${job.id}] QR generation complete. ${qrGeneratedTotal} QR codes generated.`
    );
  } catch (error) {
    campaign.status = 'pending';
    await campaign.save();
    throw error;
  }
}

// Bootstrap worker process
async function startWorker(): Promise<void> {
  await connectDatabase();

  const worker = new Worker<QRJobData>(
    'qr-generation',
    processQRGenerationJob,
    {
      connection: getRedisConnectionOptions(),
      concurrency: env.QUEUE_CONCURRENCY,
    }
  );

  worker.on('completed', (job) => {
    logger.info(`[Job ${job.id}] Completed successfully`);
  });

  worker.on('failed', (job, err) => {
    logger.error(`[Job ${job?.id}] Failed:`, err);
  });

  worker.on('progress', (job, progress) => {
    logger.debug(`[Job ${job.id}] Progress: ${progress}%`);
  });

  logger.info('QR Generation Worker started and listening for jobs...');
}

// Run only when executed directly (not imported)
if (require.main === module) {
  startWorker().catch((err) => {
    logger.error('Worker failed to start:', err);
    process.exit(1);
  });
}

export { processQRGenerationJob };
