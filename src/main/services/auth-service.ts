import { createHash } from 'node:crypto';
import { eq } from 'drizzle-orm';

import type { AuthSession, CashierUser } from '../../shared/domain';

import { getDb } from '../db/client';
import { users } from '../db/schema';
import { getActiveShiftByCashierId } from './shift-service';
import { writeAuditLog } from './audit-service';

const hashPin = (pin: string): string => createHash('sha256').update(pin).digest('hex');

const toCashierUser = (row: typeof users.$inferSelect): CashierUser => ({
  id: row.id,
  name: row.name,
  role: row.role as CashierUser['role'],
  isActive: row.isActive
});

export const loginByPin = async (pin: string): Promise<AuthSession> => {
  const db = getDb();
  const pinHash = hashPin(pin);

  const user = db
    .select()
    .from(users)
    .where(eq(users.pinHash, pinHash))
    .get();

  if (!user || !user.isActive) {
    throw new Error('Invalid PIN.');
  }

  const activeShift = await getActiveShiftByCashierId(user.id);
  await writeAuditLog({
    actorUserId: user.id,
    action: 'AUTH_LOGIN',
    entity: 'user',
    entityId: user.id
  });

  return {
    cashier: toCashierUser(user),
    activeShift
  };
};

export const logoutByUserId = async (userId: number): Promise<void> => {
  await writeAuditLog({
    actorUserId: userId,
    action: 'AUTH_LOGOUT',
    entity: 'user',
    entityId: userId
  });
};
