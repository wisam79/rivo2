import { and, desc, eq, gte, inArray, isNull, sql } from 'drizzle-orm';

import type {
  CreateSaleInput,
  InvoiceActionInput,
  InvoiceStatus,
  InvoiceSummary,
  PaymentMethod,
  ReceiptPayload,
  SaleLineResult,
  SaleResult,
  UserRole
} from '@shared/domain';

import { getDb } from '../db/client';
import { invoiceContexts, invoiceItems, invoices, payments, products, shifts, users } from '../db/schema';
import { writeAuditLog } from './audit-service';
import { getAppSettings } from './settings-service';

const now = (): number => Date.now();
const BACKOFFICE_ROLES: UserRole[] = ['OWNER', 'MANAGER'];

const generateInvoiceNo = (): string => {
  const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
  const rand = Math.floor(Math.random() * 900 + 100);
  return `INV-${stamp}-${rand}`;
};

const toInvoiceSummary = (row: typeof invoices.$inferSelect): InvoiceSummary => ({
  id: row.id,
  invoiceNo: row.invoiceNo,
  totalCents: row.totalCents,
  status: row.status as InvoiceStatus,
  createdAt: row.createdAt
});

const assertShiftActive = (cashierId: number, shiftId: number): void => {
  const db = getDb();
  const activeShift = db
    .select()
    .from(shifts)
    .where(and(eq(shifts.id, shiftId), eq(shifts.cashierId, cashierId), isNull(shifts.closedAt)))
    .get();

  if (!activeShift) {
    throw new Error('Cashier must have an active shift before checkout.');
  }
};

const assertBackofficePermission = (actorUserId: number): void => {
  const db = getDb();
  const actor = db
    .select()
    .from(users)
    .where(and(eq(users.id, actorUserId), eq(users.isActive, true)))
    .get();

  if (!actor || !BACKOFFICE_ROLES.includes(actor.role as UserRole)) {
    throw new Error('You do not have permission for this invoice action.');
  }
};

const updateInvoiceStatusWithAudit = async (
  input: InvoiceActionInput,
  nextStatus: InvoiceStatus,
  action: 'INVOICE_VOID' | 'INVOICE_REFUND'
): Promise<InvoiceSummary> => {
  const db = getDb();
  assertBackofficePermission(input.actorUserId);

  const invoice = db.select().from(invoices).where(eq(invoices.id, input.invoiceId)).get();
  if (!invoice) {
    throw new Error('Invoice not found.');
  }

  if (invoice.status !== 'PAID') {
    throw new Error('Only PAID invoices can be changed.');
  }

  const updated = db
    .update(invoices)
    .set({
      status: nextStatus
    })
    .where(eq(invoices.id, input.invoiceId))
    .returning()
    .get();

  await writeAuditLog({
    actorUserId: input.actorUserId,
    action,
    entity: 'invoice',
    entityId: updated.id,
    details: {
      invoiceNo: updated.invoiceNo,
      previousStatus: invoice.status,
      nextStatus,
      reason: input.reason
    }
  });

  return toInvoiceSummary(updated);
};

export const createSale = async (input: CreateSaleInput): Promise<SaleResult> => {
  const db = getDb();
  assertShiftActive(input.cashierId, input.shiftId);

  // Get tax rate from settings if not provided
  const settings = await getAppSettings();
  const taxRate = input.taxRate ?? settings.taxRate;

  return db.transaction((tx) => {
    const productIds = [...new Set(input.items.map((line) => line.productId))];

    const availableProducts = tx
      .select()
      .from(products)
      .where(inArray(products.id, productIds))
      .all();

    if (availableProducts.length !== productIds.length) {
      throw new Error('One or more products no longer exist.');
    }

    const catalog = new Map(availableProducts.map((row) => [row.id, row]));

    // Validate stock and build lines
    const lines: SaleLineResult[] = input.items.map((line) => {
      const product = catalog.get(line.productId);

      if (!product || !product.isActive) {
        throw new Error('A selected product is inactive or missing.');
      }

      // Check stock availability
      if (product.stockQty < line.qty) {
        throw new Error(`Insufficient stock for "${product.name}". Available: ${product.stockQty}, Requested: ${line.qty}`);
      }

      const lineTotalCents = product.priceCents * line.qty;
      return {
        productId: product.id,
        name: product.name,
        qty: line.qty,
        unitPriceCents: product.priceCents,
        lineTotalCents
      };
    });

    const subtotalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);
    const discountCents = Math.min(input.discountCents ?? 0, subtotalCents);
    const taxable = subtotalCents - discountCents;
    const taxCents = Math.round(taxable * taxRate);
    const totalCents = taxable + taxCents;
    const paidCents = totalCents;
    const paymentMethod: PaymentMethod = input.paymentMethod ?? 'cash';

    const invoice = tx
      .insert(invoices)
      .values({
        invoiceNo: generateInvoiceNo(),
        subtotalCents,
        discountCents,
        taxCents,
        totalCents,
        paidCents,
        status: 'PAID',
        createdAt: now()
      })
      .returning()
      .get();

    tx.insert(invoiceContexts)
      .values({
        invoiceId: invoice.id,
        shiftId: input.shiftId,
        cashierId: input.cashierId
      })
      .run();

    tx.insert(invoiceItems)
      .values(
        lines.map((line) => ({
          invoiceId: invoice.id,
          productId: line.productId,
          qty: line.qty,
          unitPriceCents: line.unitPriceCents,
          lineTotalCents: line.lineTotalCents
        }))
      )
      .run();

    tx.insert(payments)
      .values({
        invoiceId: invoice.id,
        method: paymentMethod,
        amountCents: paidCents,
        paidAt: now()
      })
      .run();

    // Decrement stock for each product
    for (const line of lines) {
      tx.update(products)
        .set({
          stockQty: sql`${products.stockQty} - ${line.qty}`,
          updatedAt: Date.now()
        })
        .where(eq(products.id, line.productId))
        .run();
    }

    return {
      invoiceId: invoice.id,
      invoiceNo: invoice.invoiceNo,
      subtotalCents,
      discountCents,
      taxCents,
      totalCents,
      paidCents,
      createdAt: invoice.createdAt,
      lines
    };
  });
};

export const createSaleWithAudit = async (input: CreateSaleInput): Promise<SaleResult> => {
  const sale = await createSale(input);
  await writeAuditLog({
    actorUserId: input.cashierId,
    action: 'SALE_CREATE',
    entity: 'invoice',
    entityId: sale.invoiceId,
    details: {
      shiftId: input.shiftId,
      totalCents: sale.totalCents,
      lineCount: sale.lines.length
    }
  });
  return sale;
};

export const voidInvoiceWithAudit = async (input: InvoiceActionInput): Promise<InvoiceSummary> => {
  return updateInvoiceStatusWithAudit(input, 'VOID', 'INVOICE_VOID');
};

export const refundInvoiceWithAudit = async (input: InvoiceActionInput): Promise<InvoiceSummary> => {
  return updateInvoiceStatusWithAudit(input, 'REFUNDED', 'INVOICE_REFUND');
};

export const listTodayInvoices = async (): Promise<InvoiceSummary[]> => {
  const db = getDb();
  const dayStart = new Date();
  dayStart.setHours(0, 0, 0, 0);

  return db
    .select()
    .from(invoices)
    .where(gte(invoices.createdAt, dayStart.getTime()))
    .orderBy(desc(invoices.createdAt))
    .all()
    .map(toInvoiceSummary);
};

export const getInvoiceReceiptById = async (invoiceId: number): Promise<ReceiptPayload> => {
  const db = getDb();

  const invoice = db.select().from(invoices).where(eq(invoices.id, invoiceId)).get();
  if (!invoice) {
    throw new Error('Invoice not found.');
  }

  const lines = db
    .select({
      name: products.name,
      qty: invoiceItems.qty,
      unitPriceCents: invoiceItems.unitPriceCents,
      lineTotalCents: invoiceItems.lineTotalCents
    })
    .from(invoiceItems)
    .innerJoin(products, eq(invoiceItems.productId, products.id))
    .where(eq(invoiceItems.invoiceId, invoiceId))
    .all();

  if (lines.length === 0) {
    throw new Error('Invoice items are missing.');
  }

  // Get store settings for receipt
  const settings = await getAppSettings();

  return {
    invoiceNo: invoice.invoiceNo,
    createdAt: invoice.createdAt,
    lines,
    subtotalCents: invoice.subtotalCents,
    discountCents: invoice.discountCents,
    taxCents: invoice.taxCents,
    totalCents: invoice.totalCents,
    paidCents: invoice.paidCents,
    storeName: settings.storeName,
    storeAddress: settings.storeAddress,
    storePhone: settings.storePhone,
    receiptHeader: settings.receiptHeader,
    receiptFooter: settings.receiptFooter
  };
};