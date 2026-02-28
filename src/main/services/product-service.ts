import { and, desc, eq, like, or, sql } from 'drizzle-orm';

import type { CreateProductInput, Product, UpdateProductInput, UserRole } from '@shared/domain';

import { getDb } from '../db/client';
import { products, users } from '../db/schema';
import { writeAuditLog } from './audit-service';

const CATALOG_MANAGER_ROLES: UserRole[] = ['OWNER', 'MANAGER'];

const toProduct = (row: typeof products.$inferSelect): Product => ({
  id: row.id,
  name: row.name,
  sku: row.sku ?? null,
  category: row.category,
  priceCents: row.priceCents,
  stockQty: row.stockQty,
  lowStockThreshold: row.lowStockThreshold,
  isActive: row.isActive
});

export const listProducts = async (search: string): Promise<Product[]> => {
  const db = getDb();
  const normalized = search.trim();

  if (!normalized) {
    return db
      .select()
      .from(products)
      .where(eq(products.isActive, true))
      .orderBy(products.name)
      .all()
      .map(toProduct);
  }

  const pattern = `%${normalized}%`;

  return db
    .select()
    .from(products)
    .where(
      and(
        eq(products.isActive, true),
        or(like(products.name, pattern), like(products.sku, pattern))
      )
    )
    .orderBy(products.name)
    .all()
    .map(toProduct);
};

const assertCatalogPermission = (actorUserId: number): void => {
  const db = getDb();

  const actor = db
    .select()
    .from(users)
    .where(and(eq(users.id, actorUserId), eq(users.isActive, true)))
    .get();

  if (!actor || !CATALOG_MANAGER_ROLES.includes(actor.role as UserRole)) {
    throw new Error('You do not have permission to manage products.');
  }
};

export const createProduct = async (input: CreateProductInput): Promise<Product> => {
  const db = getDb();
  assertCatalogPermission(input.actorUserId);

  const inserted = db
    .insert(products)
    .values({
      name: input.name.trim(),
      sku: input.sku?.trim() || null,
      category: input.category?.trim() || 'General',
      priceCents: input.priceCents,
      stockQty: input.stockQty ?? 0,
      lowStockThreshold: input.lowStockThreshold ?? 10
    })
    .returning()
    .get();

  await writeAuditLog({
    actorUserId: input.actorUserId,
    action: 'PRODUCT_CREATE',
    entity: 'product',
    entityId: inserted.id,
    details: {
      name: inserted.name,
      sku: inserted.sku,
      category: inserted.category,
      priceCents: inserted.priceCents,
      stockQty: inserted.stockQty,
      lowStockThreshold: inserted.lowStockThreshold
    }
  });

  return toProduct(inserted);
};

export const updateProduct = async (input: UpdateProductInput): Promise<Product> => {
  const db = getDb();
  assertCatalogPermission(input.actorUserId);

  const existing = db.select().from(products).where(eq(products.id, input.productId)).get();
  if (!existing) {
    throw new Error('Product not found.');
  }

  const updates: Record<string, unknown> = { updatedAt: Date.now() };
  if (input.name !== undefined) updates.name = input.name.trim();
  if (input.sku !== undefined) updates.sku = input.sku?.trim() || null;
  if (input.category !== undefined) updates.category = input.category.trim();
  if (input.priceCents !== undefined) updates.priceCents = input.priceCents;
  if (input.stockQty !== undefined) updates.stockQty = input.stockQty;
  if (input.lowStockThreshold !== undefined) updates.lowStockThreshold = input.lowStockThreshold;
  if (input.isActive !== undefined) updates.isActive = input.isActive;

  const updated = db
    .update(products)
    .set(updates)
    .where(eq(products.id, input.productId))
    .returning()
    .get();

  await writeAuditLog({
    actorUserId: input.actorUserId,
    action: 'PRODUCT_UPDATE',
    entity: 'product',
    entityId: updated.id,
    details: {
      previous: {
        name: existing.name,
        priceCents: existing.priceCents,
        stockQty: existing.stockQty
      },
      updated: updates
    }
  });

  return toProduct(updated);
};

export const decrementStock = async (productId: number, qty: number): Promise<void> => {
  const db = getDb();

  const result = db
    .update(products)
    .set({
      stockQty: sql`${products.stockQty} - ${qty}`,
      updatedAt: Date.now()
    })
    .where(and(eq(products.id, productId), sql`${products.stockQty} >= ${qty}`))
    .run();

  if (result.changes === 0) {
    throw new Error(`Insufficient stock for product ${productId}.`);
  }
};

export const listLowStockProducts = async (): Promise<Product[]> => {
  const db = getDb();

  return db
    .select()
    .from(products)
    .where(
      and(
        eq(products.isActive, true),
        sql`${products.stockQty} <= ${products.lowStockThreshold}`
      )
    )
    .orderBy(desc(products.stockQty))
    .all()
    .map(toProduct);
};
