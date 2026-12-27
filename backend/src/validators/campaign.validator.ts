import Joi from 'joi';

export const createCampaignSchema = Joi.object({
  name: Joi.string().trim().min(3).max(100).required().messages({
    'string.min': 'Campaign name must be at least 3 characters',
    'any.required': 'Campaign name is required',
  }),
  prefix: Joi.string()
    .trim()
    .uppercase()
    .alphanum()
    .min(2)
    .max(10)
    .required()
    .messages({
      'string.alphanum': 'Prefix must contain only letters and numbers',
      'any.required': 'Prefix is required',
    }),
  totalCoupons: Joi.number().integer().min(1).max(1_000_000).required().messages({
    'number.min': 'Must generate at least 1 coupon',
    'number.max': 'Cannot generate more than 1,000,000 coupons',
    'any.required': 'Total coupons count is required',
  }),
  startNumber: Joi.number().integer().min(1).default(1),
  description: Joi.string().trim().max(500).optional(),
  expiresAt: Joi.date().greater('now').optional(),
});

export const generateCouponsSchema = Joi.object({
  campaignId: Joi.string().hex().length(24).required().messages({
    'any.required': 'Campaign ID is required',
  }),
});
