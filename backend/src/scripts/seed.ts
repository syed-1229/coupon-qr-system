/**
 * Seed Script: Creates demo admin + sample campaign.
 * Run: npm run seed
 */
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/database';
import { Admin } from '../models/Admin.model';
import { Campaign } from '../models/Campaign.model';
import { env } from '../config/env';
import { logger } from '../utils/logger';

async function seed(): Promise<void> {
  await connectDatabase();

  logger.info('Starting database seed...');

  // Seed admin
  const existingAdmin = await Admin.findOne({ email: env.ADMIN_EMAIL });
  if (!existingAdmin) {
    const admin = await Admin.create({
      email: env.ADMIN_EMAIL,
      password: env.ADMIN_PASSWORD,
      role: 'superadmin',
    });
    logger.info(`Admin created: ${admin.email}`);
  } else {
    logger.info(`Admin already exists: ${env.ADMIN_EMAIL}`);
  }

  const admin = await Admin.findOne({ email: env.ADMIN_EMAIL });
  if (!admin) throw new Error('Admin not found after seed');

  // Seed demo campaigns
  const demoCampaigns = [
    {
      name: 'Summer Sale 2026',
      prefix: 'SALE2026',
      totalCoupons: 100,
      startNumber: 1,
      description: 'Demo campaign - Summer sale coupons',
    },
    {
      name: 'Festive Offer',
      prefix: 'FESTIVE',
      totalCoupons: 50,
      startNumber: 1,
      description: 'Demo campaign - Festive season offers',
    },
  ];

  for (const campaignData of demoCampaigns) {
    const exists = await Campaign.findOne({ prefix: campaignData.prefix });
    if (!exists) {
      const campaign = await Campaign.create({
        ...campaignData,
        status: 'pending',
        createdBy: admin._id,
      });
      logger.info(`Campaign created: ${campaign.name} (${campaign.prefix})`);
    } else {
      logger.info(`Campaign already exists: ${campaignData.prefix}`);
    }
  }

  logger.info('Seed completed successfully!');
  logger.info('');
  logger.info('Default Admin Credentials:');
  logger.info(`  Email: ${env.ADMIN_EMAIL}`);
  logger.info(`  Password: ${env.ADMIN_PASSWORD}`);
  logger.info('');
  logger.info('Next steps:');
  logger.info('  1. Login via POST /api/admin/login');
  logger.info('  2. Create a campaign via POST /api/campaign');
  logger.info('  3. Generate coupons via POST /api/campaign/generate-coupons');

  await disconnectDatabase();
  process.exit(0);
}

seed().catch((err) => {
  logger.error('Seed failed:', err);
  mongoose.disconnect();
  process.exit(1);
});
