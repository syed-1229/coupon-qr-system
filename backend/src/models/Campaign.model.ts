import mongoose, { Document, Schema } from 'mongoose';

export type CampaignStatus = 'pending' | 'generating' | 'active' | 'paused' | 'expired';

export interface ICampaign extends Document {
  name: string;
  prefix: string;
  totalCoupons: number;
  startNumber: number;
  generatedCount: number;
  status: CampaignStatus;
  description?: string;
  expiresAt?: Date;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const campaignSchema = new Schema<ICampaign>(
  {
    name: {
      type: String,
      required: [true, 'Campaign name is required'],
      trim: true,
      maxlength: [100, 'Campaign name cannot exceed 100 characters'],
    },
    prefix: {
      type: String,
      required: [true, 'Prefix is required'],
      trim: true,
      uppercase: true,
      maxlength: [10, 'Prefix cannot exceed 10 characters'],
      match: [/^[A-Z0-9]+$/, 'Prefix must be alphanumeric'],
    },
    totalCoupons: {
      type: Number,
      required: [true, 'Total coupons count is required'],
      min: [1, 'Must generate at least 1 coupon'],
      max: [1_000_000, 'Cannot generate more than 1,000,000 coupons at once'],
    },
    startNumber: {
      type: Number,
      default: 1,
      min: [1, 'Start number must be at least 1'],
    },
    generatedCount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['pending', 'generating', 'active', 'paused', 'expired'],
      default: 'pending',
    },
    description: { type: String, trim: true, maxlength: 500 },
    expiresAt: { type: Date },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'Admin',
      required: true,
    },
  },
  { timestamps: true }
);

campaignSchema.index({ prefix: 1 });
campaignSchema.index({ status: 1 });
campaignSchema.index({ createdAt: -1 });

export const Campaign = mongoose.model<ICampaign>('Campaign', campaignSchema);
