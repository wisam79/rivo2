import { and, desc, eq, gte, lte, sql } from 'drizzle-orm';

import type {
  DateRangeReportInput,
  DateRangeReportResult,
  DateRangeReportRow,
  DateRangeReportSummary,
  DailySalesSummary,
  InvoiceStatus
} from '@shared/domain';

import { getDb } from '../db/client';
import { invoiceContexts, invoices, users } from '../db/schema';

const toDayStart = (date: string): number => new Date(`${date}T00:00:00`).getTime();
const toDayEnd = (date: string): number => new Date(`${date}T23:59:59.999`).getTime();

const toDateRangeSummary = (
  rows: Array<{
    status: string;
    subtotalCents: number;
    discountCents: number;
    taxCents: number;
    totalCents: number;
  }>
): DateRangeReportSummary => {
  let paidCount = 0;
  let voidCount = 0;
  let refundedCount = 0;
  let grossSalesCents = 0;
  let discountTotalCents = 0;
  let taxTotalCents = 0;
  let netSalesCents = 0;

  for (const row of rows) {
    if (row.status === 'PAID') {
      paidCount += 1;
      grossSalesCents += row.subtotalCents;
      discountTotalCents += row.discountCents;
      taxTotalCents += row.taxCents;
      netSalesCents += row.totalCents;
    } else if (row.status === 'VOID') {
      voidCount += 1;
    } else if (row.status === 'REFUNDED') {
      refundedCount += 1;
    }
  }

  return {
    invoicesCount: rows.length,
    paidCount,
    voidCount,
    refundedCount,
    grossSalesCents,
    discountTotalCents,
    taxTotalCents,
    netSalesCents
  };
};

const toRow = (row: {
  invoiceId: number;
  invoiceNo: string;
  status: string;
  totalCents: number;
  createdAt: number;
  cashierName: string;
}): DateRangeReportRow => ({
  invoiceId: row.invoiceId,
  invoiceNo: row.invoiceNo,
  status: row.status as InvoiceStatus,
  totalCents: row.totalCents,
  createdAt: row.createdAt,
  cashierName: row.cashierName
});

export const getDateRangeReport = async (
  input: DateRangeReportInput
): Promise<DateRangeReportResult> => {
  const db = getDb();

  const fromTs = toDayStart(input.fromDate);
  const toTs = toDayEnd(input.toDate);

  if (!Number.isFinite(fromTs) || !Number.isFinite(toTs)) {
    throw new Error('Invalid report date range.');
  }
  if (fromTs > toTs) {
    throw new Error('From date must be before or equal to to date.');
  }

  const baseCondition = and(gte(invoices.createdAt, fromTs), lte(invoices.createdAt, toTs));
  const finalCondition =
    input.status === 'ALL' ? baseCondition : and(baseCondition, eq(invoices.status, input.status));

  const rawRows = db
    .select({
      invoiceId: invoices.id,
      invoiceNo: invoices.invoiceNo,
      status: invoices.status,
      subtotalCents: invoices.subtotalCents,
      discountCents: invoices.discountCents,
      taxCents: invoices.taxCents,
      totalCents: invoices.totalCents,
      createdAt: invoices.createdAt,
      cashierName: users.name
    })
    .from(invoices)
    .innerJoin(invoiceContexts, eq(invoiceContexts.invoiceId, invoices.id))
    .innerJoin(users, eq(invoiceContexts.cashierId, users.id))
    .where(finalCondition)
    .orderBy(desc(invoices.createdAt))
    .all();

  return {
    summary: toDateRangeSummary(rawRows),
    rows: rawRows.map(toRow)
  };
};

export const getDailySalesSummary = async (): Promise<DailySalesSummary> => {
  const db = getDb();
  const dayStart = new Date();
  dayStart.setHours(0, 0, 0, 0);

  const rows = db
    .select({
      invoicesCount: sql<number>`count(*)`,
      grossSalesCents: sql<number>`coalesce(sum(${invoices.subtotalCents}), 0)`,
      discountTotalCents: sql<number>`coalesce(sum(${invoices.discountCents}), 0)`,
      taxTotalCents: sql<number>`coalesce(sum(${invoices.taxCents}), 0)`,
      netSalesCents: sql<number>`coalesce(sum(${invoices.totalCents}), 0)`
    })
    .from(invoices)
    .where(and(gte(invoices.createdAt, dayStart.getTime()), eq(invoices.status, 'PAID')))
    .all();

  const row = rows[0];
  return {
    invoicesCount: row?.invoicesCount ?? 0,
    grossSalesCents: row?.grossSalesCents ?? 0,
    discountTotalCents: row?.discountTotalCents ?? 0,
    taxTotalCents: row?.taxTotalCents ?? 0,
    netSalesCents: row?.netSalesCents ?? 0
  };
};

