import { eq } from 'drizzle-orm';

import type { AppSettings, UpdateAppSettingsInput } from '@shared/domain';

import { getDb } from '../db/client';
import { appSettings } from '../db/schema';
import { writeAuditLog } from './audit-service';

const DEFAULT_SETTINGS: AppSettings = {
    taxRate: 0.15,
    receiptHeader: 'RIVO POS',
    receiptFooter: 'Thank you for your purchase!',
    storeName: 'RIVO Store',
    storePhone: '',
    storeAddress: ''
};

const SETTINGS_KEY = 'app_settings';

export const getAppSettings = async (): Promise<AppSettings> => {
    const db = getDb();

    const row = db
        .select()
        .from(appSettings)
        .where(eq(appSettings.key, SETTINGS_KEY))
        .get();

    if (!row) {
        // Initialize with defaults
        db.insert(appSettings)
            .values({
                key: SETTINGS_KEY,
                value: JSON.stringify(DEFAULT_SETTINGS)
            })
            .run();

        return DEFAULT_SETTINGS;
    }

    try {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(row.value) };
    } catch {
        return DEFAULT_SETTINGS;
    }
};

export const updateAppSettings = async (input: UpdateAppSettingsInput): Promise<AppSettings> => {
    const db = getDb();

    const current = await getAppSettings();

    const updated: AppSettings = {
        taxRate: input.taxRate ?? current.taxRate,
        receiptHeader: input.receiptHeader ?? current.receiptHeader,
        receiptFooter: input.receiptFooter ?? current.receiptFooter,
        storeName: input.storeName ?? current.storeName,
        storePhone: input.storePhone ?? current.storePhone,
        storeAddress: input.storeAddress ?? current.storeAddress
    };

    const existing = db
        .select()
        .from(appSettings)
        .where(eq(appSettings.key, SETTINGS_KEY))
        .get();

    if (existing) {
        db.update(appSettings)
            .set({
                value: JSON.stringify(updated),
                updatedAt: Date.now()
            })
            .where(eq(appSettings.key, SETTINGS_KEY))
            .run();
    } else {
        db.insert(appSettings)
            .values({
                key: SETTINGS_KEY,
                value: JSON.stringify(updated)
            })
            .run();
    }

    await writeAuditLog({
        actorUserId: input.actorUserId,
        action: 'SETTINGS_UPDATE',
        entity: 'app_settings',
        entityId: null,
        details: {
            previous: current,
            updated
        }
    });

    return updated;
};

export const getTaxRate = async (): Promise<number> => {
    const settings = await getAppSettings();
    return settings.taxRate;
};