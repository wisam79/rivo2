import { createHash } from 'node:crypto';

import { and, desc, eq } from 'drizzle-orm';

import type {
  CreateUserInput,
  UserAccount,
  UserActiveInput,
  UserResetPinInput
} from '@shared/domain';

import { getDb } from '../db/client';
import { users } from '../db/schema';
import { writeAuditLog } from './audit-service';

const hashPin = (pin: string): string => createHash('sha256').update(pin).digest('hex');

const toUserAccount = (row: typeof users.$inferSelect): UserAccount => ({
  id: row.id,
  name: row.name,
  role: row.role as UserAccount['role'],
  isActive: row.isActive,
  createdAt: row.createdAt
});

const assertOwnerPermission = (actorUserId: number): void => {
  const db = getDb();
  const actor = db
    .select()
    .from(users)
    .where(and(eq(users.id, actorUserId), eq(users.isActive, true)))
    .get();

  if (!actor || actor.role !== 'OWNER') {
    throw new Error('Only OWNER can manage users.');
  }
};

export const listUsers = async (actorUserId: number): Promise<UserAccount[]> => {
  assertOwnerPermission(actorUserId);
  const db = getDb();

  return db
    .select()
    .from(users)
    .orderBy(desc(users.createdAt))
    .all()
    .map(toUserAccount);
};

export const createUser = async (input: CreateUserInput): Promise<UserAccount> => {
  assertOwnerPermission(input.actorUserId);
  const db = getDb();

  const created = db
    .insert(users)
    .values({
      name: input.name.trim(),
      role: input.role,
      pinHash: hashPin(input.pin),
      isActive: true
    })
    .returning()
    .get();

  await writeAuditLog({
    actorUserId: input.actorUserId,
    action: 'USER_CREATE',
    entity: 'user',
    entityId: created.id,
    details: {
      name: created.name,
      role: created.role
    }
  });

  return toUserAccount(created);
};

export const setUserActive = async (input: UserActiveInput): Promise<UserAccount> => {
  assertOwnerPermission(input.actorUserId);
  const db = getDb();

  if (!input.isActive && input.actorUserId === input.userId) {
    throw new Error('You cannot deactivate your own account.');
  }

  const updated = db
    .update(users)
    .set({
      isActive: input.isActive
    })
    .where(eq(users.id, input.userId))
    .returning()
    .get();

  if (!updated) {
    throw new Error('User not found.');
  }

  await writeAuditLog({
    actorUserId: input.actorUserId,
    action: 'USER_SET_ACTIVE',
    entity: 'user',
    entityId: updated.id,
    details: {
      isActive: updated.isActive
    }
  });

  return toUserAccount(updated);
};

export const resetUserPin = async (input: UserResetPinInput): Promise<void> => {
  assertOwnerPermission(input.actorUserId);
  const db = getDb();

  const updated = db
    .update(users)
    .set({
      pinHash: hashPin(input.newPin)
    })
    .where(eq(users.id, input.userId))
    .returning()
    .get();

  if (!updated) {
    throw new Error('User not found.');
  }

  await writeAuditLog({
    actorUserId: input.actorUserId,
    action: 'USER_RESET_PIN',
    entity: 'user',
    entityId: updated.id
  });
};

