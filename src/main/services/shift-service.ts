import { and, eq, isNull, sql } from 'drizzle-orm';

import type { CloseShiftInput, OpenShiftInput, ShiftSummary } from '@shared/domain';

import { getDb } from '../db/client';
import { invoiceContexts, invoices, shifts } from '../db/schema';
import { writeAuditLog } from './audit-service';

const now = (): number => Date.now();

const toShiftSummary = (
  shift: typeof shifts.$inferSelect,
  salesTotalCents: number
): ShiftSummary => ({
  id: shift.id,
  cashierId: shift.cashierId,
  openedAt: shift.openedAt,
  closedAt: shift.closedAt ?? null,
  openingCashCents: shift.openingCashCents,
  closingCashCents: shift.closingCashCents ?? null,
  salesTotalCents,
  varianceCents: shift.varianceCents ?? null
});

const getShiftSalesTotal = (shiftId: number): number => {
  const db = getDb();
  const rows = db
    .select({
      total: sql<number>`coalesce(sum(${invoices.totalCents}), 0)`
    })
    .from(invoiceContexts)
    .innerJoin(invoices, eq(invoiceContexts.invoiceId, invoices.id))
    .where(and(eq(invoiceContexts.shiftId, shiftId), eq(invoices.status, 'PAID')))
    .all();

  return rows[0]?.total ?? 0;
};

export const getActiveShiftByCashierId = async (cashierId: number): Promise<ShiftSummary | null> => {
  const db = getDb();
  const shift = db
    .select()
    .from(shifts)
    .where(and(eq(shifts.cashierId, cashierId), isNull(shifts.closedAt)))
    .get();

  if (!shift) {
    return null;
  }

  return toShiftSummary(shift, getShiftSalesTotal(shift.id));
};

export const openShift = async (input: OpenShiftInput): Promise<ShiftSummary> => {
  const db = getDb();

  const activeShift = db
    .select()
    .from(shifts)
    .where(and(eq(shifts.cashierId, input.cashierId), isNull(shifts.closedAt)))
    .get();

  if (activeShift) {
    throw new Error('Cashier already has an active shift.');
  }

  const created = db
    .insert(shifts)
    .values({
      cashierId: input.cashierId,
      openingCashCents: input.openingCashCents,
      openedAt: now()
    })
    .returning()
    .get();

  await writeAuditLog({
    actorUserId: input.cashierId,
    action: 'SHIFT_OPEN',
    entity: 'shift',
    entityId: created.id,
    details: {
      openingCashCents: input.openingCashCents
    }
  });

  return toShiftSummary(created, 0);
};

export const closeShift = async (input: CloseShiftInput): Promise<ShiftSummary> => {
  const db = getDb();
  const shift = db.select().from(shifts).where(eq(shifts.id, input.shiftId)).get();

  if (!shift) {
    throw new Error('Shift not found.');
  }

  if (shift.closedAt) {
    throw new Error('Shift is already closed.');
  }

  const salesTotalCents = getShiftSalesTotal(shift.id);
  const expectedDrawer = shift.openingCashCents + salesTotalCents;
  const varianceCents = input.closingCashCents - expectedDrawer;

  const closedShift = db
    .update(shifts)
    .set({
      closingCashCents: input.closingCashCents,
      closedAt: now(),
      varianceCents
    })
    .where(eq(shifts.id, shift.id))
    .returning()
    .get();

  await writeAuditLog({
    actorUserId: shift.cashierId,
    action: 'SHIFT_CLOSE',
    entity: 'shift',
    entityId: shift.id,
    details: {
      closingCashCents: input.closingCashCents,
      salesTotalCents,
      varianceCents
    }
  });

  return toShiftSummary(closedShift, salesTotalCents);
};
