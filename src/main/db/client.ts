import { createHash } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

import BetterSqlite3 from 'better-sqlite3';
import electron from 'electron';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/better-sqlite3';

import { products, schema, users } from './schema';

type DatabaseClient = ReturnType<typeof drizzle<typeof schema>>;

let sqlite: BetterSqlite3 | null = null;
let db: DatabaseClient | null = null;
const { app } = electron;

const hashPin = (pin: string): string => createHash('sha256').update(pin).digest('hex');

const createSchemaSql = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  pin_hash TEXT NOT NULL UNIQUE,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL DEFAULT (strftime('%s','now') * 1000)
);

CREATE TABLE IF NOT EXISTS shifts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cashier_id INTEGER NOT NULL,
  opened_at INTEGER NOT NULL DEFAULT (strftime('%s','now') * 1000),
  closed_at INTEGER,
  opening_cash_cents INTEGER NOT NULL,
  closing_cash_cents INTEGER,
  variance_cents INTEGER,
  FOREIGN KEY(cashier_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  sku TEXT,
  category TEXT NOT NULL DEFAULT 'General',
  price_cents INTEGER NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL DEFAULT (strftime('%s','now') * 1000),
  updated_at INTEGER NOT NULL DEFAULT (strftime('%s','now') * 1000)
);

CREATE TABLE IF NOT EXISTS invoices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  invoice_no TEXT NOT NULL UNIQUE,
  subtotal_cents INTEGER NOT NULL,
  discount_cents INTEGER NOT NULL DEFAULT 0,
  tax_cents INTEGER NOT NULL DEFAULT 0,
  total_cents INTEGER NOT NULL,
  paid_cents INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'PAID',
  created_at INTEGER NOT NULL DEFAULT (strftime('%s','now') * 1000)
);

CREATE TABLE IF NOT EXISTS invoice_contexts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  invoice_id INTEGER NOT NULL,
  shift_id INTEGER NOT NULL,
  cashier_id INTEGER NOT NULL,
  FOREIGN KEY(invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
  FOREIGN KEY(shift_id) REFERENCES shifts(id),
  FOREIGN KEY(cashier_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS invoice_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  invoice_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  qty INTEGER NOT NULL,
  unit_price_cents INTEGER NOT NULL,
  line_total_cents INTEGER NOT NULL,
  FOREIGN KEY(invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
  FOREIGN KEY(product_id) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  invoice_id INTEGER NOT NULL,
  method TEXT NOT NULL,
  amount_cents INTEGER NOT NULL,
  paid_at INTEGER NOT NULL DEFAULT (strftime('%s','now') * 1000),
  FOREIGN KEY(invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_user_id INTEGER NOT NULL,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id INTEGER,
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL DEFAULT (strftime('%s','now') * 1000),
  FOREIGN KEY(actor_user_id) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_invoices_created_at ON invoices(created_at);
CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice_id ON invoice_items(invoice_id);
CREATE INDEX IF NOT EXISTS idx_shift_cashier ON shifts(cashier_id);
CREATE INDEX IF NOT EXISTS idx_shift_opened_closed ON shifts(opened_at, closed_at);
CREATE INDEX IF NOT EXISTS idx_invoice_context_shift ON invoice_contexts(shift_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor_time ON audit_logs(actor_user_id, created_at);
`;

const seedProducts = [
  { name: 'Espresso', sku: 'ESP-001', category: 'Coffee', priceCents: 300 },
  { name: 'Cappuccino', sku: 'COF-010', category: 'Coffee', priceCents: 450 },
  { name: 'Orange Juice', sku: 'JUI-002', category: 'Juice', priceCents: 500 },
  { name: 'Cheese Croissant', sku: 'BAK-105', category: 'Bakery', priceCents: 375 }
];

const seedUsers = [
  {
    name: 'Owner',
    role: 'OWNER',
    pinHash: hashPin('1234')
  },
  {
    name: 'Cashier',
    role: 'CASHIER',
    pinHash: hashPin('1111')
  }
];

export const getDatabaseFilePath = (): string => {
  const userDataPath = app.getPath('userData');
  const dataDir = join(userDataPath, 'data');
  mkdirSync(dataDir, { recursive: true });
  return join(dataDir, 'rivo.db');
};

const seedIfEmpty = (client: DatabaseClient): void => {
  const [{ count: productsCount }] = client
    .select({ count: sql<number>`count(*)` })
    .from(products)
    .all();

  if (productsCount === 0) {
    client.insert(products).values(seedProducts).run();
  }

  const [{ count: usersCount }] = client.select({ count: sql<number>`count(*)` }).from(users).all();
  if (usersCount === 0) {
    client.insert(users).values(seedUsers).run();
  }
};

export const initDatabase = (): DatabaseClient => {
  if (db) {
    return db;
  }

  const dbPath = getDatabaseFilePath();
  mkdirSync(dirname(dbPath), { recursive: true });

  sqlite = new BetterSqlite3(dbPath);
  sqlite.pragma('journal_mode = WAL');
  sqlite.pragma('synchronous = NORMAL');
  sqlite.pragma('foreign_keys = ON');
  sqlite.exec(createSchemaSql);

  db = drizzle(sqlite, { schema });
  seedIfEmpty(db);

  return db;
};

export const getDb = (): DatabaseClient => {
  if (!db) {
    throw new Error('Database is not initialized. Call initDatabase first.');
  }
  return db;
};

export const getSqlite = (): BetterSqlite3 => {
  if (!sqlite) {
    throw new Error('Database is not initialized. Call initDatabase first.');
  }
  return sqlite;
};

export const closeDatabase = (): void => {
  sqlite?.close();
  sqlite = null;
  db = null;
};
