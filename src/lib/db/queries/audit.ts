import { desc } from 'drizzle-orm';

import { getDb } from '@/lib/db/client';
import { auditLogs } from '@/lib/db/schema';
import { randomId } from '@/lib/utils/hash';
import type { AuditLog } from '@/types';

/** Editorial audit trail (spec §14 / §31). Every admin mutation writes here. */

export async function logAudit(entry: {
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
}): Promise<void> {
  const db = await getDb();
  await db.insert(auditLogs).values({
    id: randomId('aud'),
    userId: entry.userId,
    action: entry.action,
    entityType: entry.entityType,
    entityId: entry.entityId,
    before: entry.before ?? null,
    after: entry.after ?? null,
    createdAt: new Date(),
  });
}

export async function listAuditLogs(limit = 100): Promise<AuditLog[]> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(auditLogs)
    .orderBy(desc(auditLogs.createdAt))
    .limit(limit);
  return rows as AuditLog[];
}
