import { z } from 'zod';

export const productSearchSchema = z.string().trim().max(120).optional().default('');

export const createProductSchema = z.object({
  actorUserId: z.number().int().positive(),
  name: z.string().trim().min(2).max(80),
  sku: z.string().trim().max(64).nullable().optional(),
  category: z.string().trim().max(60).optional(),
  priceCents: z.number().int().min(1).max(10000000)
});

export const createSaleSchema = z.object({
  cashierId: z.number().int().positive(),
  shiftId: z.number().int().positive(),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        qty: z.number().int().positive().max(500)
      })
    )
    .min(1),
  discountCents: z.number().int().min(0).max(10000000).default(0),
  taxRate: z.number().min(0).max(0.25).default(0.15),
  paymentMethod: z.literal('cash').default('cash')
});

export const invoiceActionSchema = z.object({
  actorUserId: z.number().int().positive(),
  invoiceId: z.number().int().positive(),
  reason: z.string().trim().min(3).max(240)
});

export const loginSchema = z.object({
  pin: z.string().trim().min(4).max(12)
});

export const shiftByCashierSchema = z.object({
  cashierId: z.number().int().positive()
});

export const invoiceByIdSchema = z.object({
  invoiceId: z.number().int().positive()
});

export const openShiftSchema = z.object({
  cashierId: z.number().int().positive(),
  openingCashCents: z.number().int().min(0).max(100000000)
});

export const closeShiftSchema = z.object({
  shiftId: z.number().int().positive(),
  closingCashCents: z.number().int().min(0).max(100000000)
});

export const auditLimitSchema = z.number().int().min(1).max(200).optional().default(20);

export const reportRangeSchema = z.object({
  fromDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  toDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status: z.enum(['ALL', 'PAID', 'VOID', 'REFUNDED']).default('ALL')
});

export const createUserSchema = z.object({
  actorUserId: z.number().int().positive(),
  name: z.string().trim().min(2).max(80),
  role: z.enum(['OWNER', 'MANAGER', 'CASHIER']),
  pin: z.string().trim().regex(/^\d{4,8}$/)
});

export const userActiveSchema = z.object({
  actorUserId: z.number().int().positive(),
  userId: z.number().int().positive(),
  isActive: z.boolean()
});

export const userResetPinSchema = z.object({
  actorUserId: z.number().int().positive(),
  userId: z.number().int().positive(),
  newPin: z.string().trim().regex(/^\d{4,8}$/)
});

export const backupActionSchema = z.object({
  actorUserId: z.number().int().positive()
});

export const printReceiptSchema = z.object({
  invoiceNo: z.string().min(3).max(64),
  createdAt: z.number().int().positive(),
  lines: z
    .array(
      z.object({
        name: z.string().min(1).max(120),
        qty: z.number().int().positive(),
        unitPriceCents: z.number().int().positive(),
        lineTotalCents: z.number().int().positive()
      })
    )
    .min(1),
  subtotalCents: z.number().int().nonnegative(),
  discountCents: z.number().int().nonnegative(),
  taxCents: z.number().int().nonnegative(),
  totalCents: z.number().int().nonnegative(),
  paidCents: z.number().int().nonnegative()
});
