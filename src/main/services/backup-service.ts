import { copyFile, mkdir, stat, unlink } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';

import electron from 'electron';
import { and, eq } from 'drizzle-orm';

import type {
  BackupActionInput,
  BackupCreateResult,
  BackupRestoreResult,
  UserRole
} from '@shared/domain';

import { closeDatabase, getDatabaseFilePath, getDb, getSqlite, initDatabase } from '../db/client';
import { users } from '../db/schema';
import { writeAuditLog } from './audit-service';

const { app, dialog } = electron;
const BACKOFFICE_ROLES: UserRole[] = ['OWNER'];

const pad2 = (value: number): string => String(value).padStart(2, '0');

const buildBackupName = (): string => {
  const now = new Date();
  const stamp = `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}-${pad2(
    now.getHours()
  )}${pad2(now.getMinutes())}${pad2(now.getSeconds())}`;
  return `rivo-backup-${stamp}.db`;
};

const toDbPathWithExtension = (filePath: string): string => {
  if (extname(filePath).length > 0) {
    return filePath;
  }
  return `${filePath}.db`;
};

const removeIfExists = async (filePath: string): Promise<void> => {
  try {
    await unlink(filePath);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code !== 'ENOENT') {
      throw error;
    }
  }
};

const assertOwnerPermission = (actorUserId: number): void => {
  const db = getDb();
  const actor = db
    .select()
    .from(users)
    .where(and(eq(users.id, actorUserId), eq(users.isActive, true)))
    .get();

  if (!actor || !BACKOFFICE_ROLES.includes(actor.role as UserRole)) {
    throw new Error('Only OWNER can manage backup and restore.');
  }
};

const writeRestoreAuditIfPossible = async (
  actorUserId: number,
  restoredPath: string
): Promise<void> => {
  const db = getDb();
  const actor = db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, actorUserId))
    .get();

  if (!actor) {
    return;
  }

  await writeAuditLog({
    actorUserId,
    action: 'BACKUP_RESTORE',
    entity: 'system',
    entityId: null,
    details: {
      fileName: basename(restoredPath)
    }
  });
};

export const createDatabaseBackup = async (
  input: BackupActionInput
): Promise<BackupCreateResult> => {
  assertOwnerPermission(input.actorUserId);

  const backupDirectory = join(app.getPath('documents'), 'RivoBackups');
  await mkdir(backupDirectory, { recursive: true });

  const saveDialogResult = await dialog.showSaveDialog({
    title: 'Create Rivo Database Backup',
    defaultPath: join(backupDirectory, buildBackupName()),
    buttonLabel: 'Create Backup',
    filters: [
      { name: 'SQLite Database', extensions: ['db', 'sqlite', 'sqlite3'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });

  if (saveDialogResult.canceled || !saveDialogResult.filePath) {
    throw new Error('Backup action was cancelled.');
  }

  const targetPath = toDbPathWithExtension(saveDialogResult.filePath);
  const sqliteDatabase = getSqlite() as unknown as {
    backup?: (filePath: string) => Promise<void>;
  };

  if (typeof sqliteDatabase.backup === 'function') {
    await sqliteDatabase.backup(targetPath);
  } else {
    getSqlite().pragma('wal_checkpoint(TRUNCATE)');
    await copyFile(getDatabaseFilePath(), targetPath);
  }

  const backupStat = await stat(targetPath);
  const createdAt = Date.now();

  await writeAuditLog({
    actorUserId: input.actorUserId,
    action: 'BACKUP_CREATE',
    entity: 'system',
    entityId: null,
    details: {
      fileName: basename(targetPath),
      sizeBytes: backupStat.size
    }
  });

  return {
    filePath: targetPath,
    fileName: basename(targetPath),
    sizeBytes: backupStat.size,
    createdAt
  };
};

export const restoreDatabaseBackup = async (
  input: BackupActionInput
): Promise<BackupRestoreResult> => {
  assertOwnerPermission(input.actorUserId);

  const openDialogResult = await dialog.showOpenDialog({
    title: 'Restore Rivo Database Backup',
    buttonLabel: 'Restore',
    properties: ['openFile'],
    filters: [
      { name: 'SQLite Database', extensions: ['db', 'sqlite', 'sqlite3'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });

  if (openDialogResult.canceled || openDialogResult.filePaths.length === 0) {
    throw new Error('Restore action was cancelled.');
  }

  const selectedPath = openDialogResult.filePaths[0];
  const databasePath = getDatabaseFilePath();

  if (selectedPath === databasePath) {
    throw new Error('Selected file is already the active database.');
  }

  closeDatabase();

  try {
    await copyFile(selectedPath, databasePath);
    await removeIfExists(`${databasePath}-wal`);
    await removeIfExists(`${databasePath}-shm`);
  } finally {
    initDatabase();
  }

  await writeRestoreAuditIfPossible(input.actorUserId, selectedPath);

  return {
    filePath: selectedPath,
    fileName: basename(selectedPath),
    restoredAt: Date.now()
  };
};
