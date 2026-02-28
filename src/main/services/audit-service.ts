import { desc } from 'drizzle-orm';

import type { AuditLogEntry } from '@shared/domain';

import { auditLogs } from '../db/schema';
import { getDb } from '../db/client';

type AuditInput = {
  actorUserId: number;
  action: string;
  entity: string;
  entityId?: number | null;
  details?: Record<string, unknown>;
};

export const writeAuditLog = async (input: AuditInput): Promise<void> => {
  const db = getDb();

  db.insert(auditLogs)
    .values({
      actorUserId: input.actorUserId,
      action: input.action,
      entity: input.entity,
      entityId: input.entityId ?? null,
      detailsJson: JSON.stringify(input.details ?? {})
    })
    .run();
};

const toAuditLogEntry = (row: typeof auditLogs.$inferSelect): AuditLogEntry => ({
  id: row.id,
  actorUserId: row.actorUserId,
  action: row.action,
  entity: row.entity,
  entityId: row.entityId ?? null,
  detailsJson: row.detailsJson,
  createdAt: row.createdAt
});

export const listRecentAuditLogs = async (limit = 20): Promise<AuditLogEntry[]> => {
  const db = getDb();
  const safeLimit = Math.max(1, Math.min(limit, 200));

  return db
    .select()
    .from(auditLogs)
    .orderBy(desc(auditLogs.createdAt))
    .limit(safeLimit)
    .all()
    .map(toAuditLogEntry);
};
