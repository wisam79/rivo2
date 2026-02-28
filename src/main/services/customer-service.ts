import { and, eq, like, or, sql } from 'drizzle-orm';

import type { CreateCustomerInput, Customer, UpdateCustomerInput, UserRole } from '@shared/domain';

import { getDb } from '../db/client';
import { customers, users } from '../db/schema';
import { writeAuditLog } from './audit-service';

const MANAGER_ROLES: UserRole[] = ['OWNER', 'MANAGER'];

const toCustomer = (row: typeof customers.$inferSelect): Customer => ({
    id: row.id,
    name: row.name,
    phone: row.phone ?? null,
    email: row.email ?? null,
    address: row.address ?? null,
    notes: row.notes ?? null,
    totalSpentCents: row.totalSpentCents,
    isActive: row.isActive,
    createdAt: row.createdAt
});

const assertManagerPermission = (actorUserId: number): void => {
    const db = getDb();

    const actor = db
        .select()
        .from(users)
        .where(and(eq(users.id, actorUserId), eq(users.isActive, true)))
        .get();

    if (!actor || !MANAGER_ROLES.includes(actor.role as UserRole)) {
        throw new Error('You do not have permission to manage customers.');
    }
};

export const listCustomers = async (search: string): Promise<Customer[]> => {
    const db = getDb();
    const normalized = search.trim();

    if (!normalized) {
        return db
            .select()
            .from(customers)
            .where(eq(customers.isActive, true))
            .orderBy(customers.name)
            .all()
            .map(toCustomer);
    }

    const pattern = `%${normalized}%`;

    return db
        .select()
        .from(customers)
        .where(
            and(
                eq(customers.isActive, true),
                or(
                    like(customers.name, pattern),
                    like(customers.phone, pattern),
                    like(customers.email, pattern)
                )
            )
        )
        .orderBy(customers.name)
        .all()
        .map(toCustomer);
};

export const getCustomerById = async (customerId: number): Promise<Customer | null> => {
    const db = getDb();

    const row = db
        .select()
        .from(customers)
        .where(eq(customers.id, customerId))
        .get();

    return row ? toCustomer(row) : null;
};

export const createCustomer = async (input: CreateCustomerInput): Promise<Customer> => {
    const db = getDb();
    assertManagerPermission(input.actorUserId);

    const inserted = db
        .insert(customers)
        .values({
            name: input.name.trim(),
            phone: input.phone?.trim() || null,
            email: input.email?.trim() || null,
            address: input.address?.trim() || null,
            notes: input.notes?.trim() || null
        })
        .returning()
        .get();

    await writeAuditLog({
        actorUserId: input.actorUserId,
        action: 'CUSTOMER_CREATE',
        entity: 'customer',
        entityId: inserted.id,
        details: {
            name: inserted.name,
            phone: inserted.phone,
            email: inserted.email
        }
    });

    return toCustomer(inserted);
};

export const updateCustomer = async (input: UpdateCustomerInput): Promise<Customer> => {
    const db = getDb();
    assertManagerPermission(input.actorUserId);

    const existing = db.select().from(customers).where(eq(customers.id, input.customerId)).get();
    if (!existing) {
        throw new Error('Customer not found.');
    }

    const updates: Record<string, unknown> = { updatedAt: Date.now() };
    if (input.name !== undefined) updates.name = input.name.trim();
    if (input.phone !== undefined) updates.phone = input.phone?.trim() || null;
    if (input.email !== undefined) updates.email = input.email?.trim() || null;
    if (input.address !== undefined) updates.address = input.address?.trim() || null;
    if (input.notes !== undefined) updates.notes = input.notes?.trim() || null;
    if (input.isActive !== undefined) updates.isActive = input.isActive;

    const updated = db
        .update(customers)
        .set(updates)
        .where(eq(customers.id, input.customerId))
        .returning()
        .get();

    await writeAuditLog({
        actorUserId: input.actorUserId,
        action: 'CUSTOMER_UPDATE',
        entity: 'customer',
        entityId: updated.id,
        details: {
            previous: {
                name: existing.name,
                phone: existing.phone
            },
            updated: updates
        }
    });

    return toCustomer(updated);
};

export const updateCustomerTotalSpent = async (customerId: number, additionalCents: number): Promise<void> => {
    const db = getDb();

    db.update(customers)
        .set({
            totalSpentCents: sql`${customers.totalSpentCents} + ${additionalCents}`,
            updatedAt: Date.now()
        })
        .where(eq(customers.id, customerId))
        .run();
};
