import { z } from 'zod';

export const cityEnum = z.enum(['Chandigarh', 'Mohali', 'Zirakpur', 'Panchkula', 'Other']);
export const propertyTypeEnum = z.enum(['Apartment', 'Villa', 'Plot', 'Office', 'Retail']);
export const bhkEnum = z.enum(['Studio', 'One', 'Two', 'Three', 'Four']);
export const purposeEnum = z.enum(['Buy', 'Rent']);
export const timelineEnum = z.enum(['ZeroToThreeMonths', 'ThreeToSixMonths', 'OverSixMonths', 'Exploring']);
export const sourceEnum = z.enum(['Website', 'Referral', 'Walk_in', 'Call', 'Other']);
export const statusEnum = z.enum(['New', 'Qualified', 'Contacted', 'Visited', 'Negotiation', 'Converted', 'Dropped']);

export const buyerSchema = z.object({
  fullName: z.string().min(2).max(80),
  email: z.string().email().max(100).optional().or(z.literal('')),
  phone: z.string().regex(/^[\+\d\s\-\(\)]{10,20}$/, "Invalid phone number format"),
  city: cityEnum,
  propertyType: propertyTypeEnum,
  bhk: bhkEnum.optional(),
  purpose: purposeEnum,
  budgetMin: z.number().int().positive().optional(),
  budgetMax: z.number().int().positive().optional(),
  timeline: timelineEnum,
  source: sourceEnum,
  status: statusEnum.optional(),
  notes: z.string().max(1000).optional(),
  tags: z.array(z.string()).optional(),
  ownerId: z.string().uuid(),
  updatedAt: z.date().optional(),
  attachmentUrls: z.array(z.string().url()).optional(),
}).superRefine((data, ctx) => {
  // Conditional BHK required
  if ((data.propertyType === 'Apartment' || data.propertyType === 'Villa') && !data.bhk) {
    ctx.addIssue({
      path: ['bhk'],
      code: z.ZodIssueCode.custom,
      message: 'BHK is required for Apartment or Villa.'
    });
  }
  // budgetMax >= budgetMin
  if (data.budgetMax !== undefined && data.budgetMin !== undefined && data.budgetMax < data.budgetMin) {
    ctx.addIssue({
      path: ['budgetMax'],
      code: z.ZodIssueCode.custom,
      message: 'budgetMax must be >= budgetMin.'
    });
  }
});

export const buyerHistorySchema = z.object({
  buyerId: z.string().uuid(),
  changedBy: z.string().uuid(),
  changedAt: z.date(),
  diff: z.record(z.string(), z.unknown()),
});
