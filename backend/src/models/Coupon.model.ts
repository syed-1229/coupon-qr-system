import mongoose, { Document, Schema } from 'mongoose';

export type CouponStatus = 'unused' | 'used' | 'expired' | 'blocked';

export interface ICoupon extends Document {
  couponCode: string;
  campaignId: mongoose.Types.ObjectId;
  qrCodeUrl: string;
  qrCodePath?: string;
  status: CouponStatus;
  usedAt?: Date;
  usedByIp?: string;
  createdAt: Date;
  updatedAt: Date;
}

const couponSchema = new Schema<ICoupon>(
  {
    couponCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    campaignId: {
      type: Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true,
      index: true,
    },
    qrCodeUrl: { type: String, default: '' },
    qrCodePath: { type: String },
    status: {
      type: String,
      enum: ['unused', 'used', 'expired', 'blocked'],
      default: 'unused',
      index: true,
    },
    usedAt: { type: Date },
    usedByIp: { type: String },
  },
  {
    timestamps: true,
    // Optimize reads with lean() calls
  }
);

// Compound index for common query patterns
couponSchema.index({ campaignId: 1, status: 1 });
couponSchema.index({ couponCode: 1, status: 1 });
couponSchema.index({ createdAt: -1 });

export const Coupon = mongoose.model<ICoupon>('Coupon', couponSchema);
