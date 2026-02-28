import { useState } from 'react';
import { useI18n } from '@renderer/i18n';

type BackupPanelProps = {
  onCreate: () => Promise<void>;
  onRestore: () => Promise<void>;
};

export const BackupPanel = ({ onCreate, onRestore }: BackupPanelProps) => {
  const [busy, setBusy] = useState<'create' | 'restore' | null>(null);
  const { t } = useI18n();

  return (
    <section className="rounded bg-white dark:bg-slate-900/50 p-5 border border-slate-200 dark:border-slate-800">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-[15px] font-bold tracking-wider text-slate-900 dark:text-white uppercase">{t('backup.title')}</h2>
          <p className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('backup.subtitle')}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-500/20">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-5 w-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
          </svg>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <button
          type="button"
          disabled={busy !== null}
          onClick={async () => {
            setBusy('create');
            try {
              await onCreate();
            } catch {
              // Handled by parent via toast.
            } finally {
              setBusy(null);
            }
          }}
          className="group relative overflow-hidden rounded border border-slate-900 dark:border-slate-100 bg-slate-900 dark:bg-slate-100 px-4 py-4 text-left transition-all hover:bg-black dark:hover:bg-white active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60"
        >
          <p className="text-[13px] font-bold text-white dark:text-slate-900 uppercase tracking-widest">{t('backup.createBackup')}</p>
          <p className="mt-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500">{t('backup.saveCurrentDb')}</p>
        </button>

        <button
          type="button"
          disabled={busy !== null}
          onClick={async () => {
            const confirmed = window.confirm(
              t('backup.restoreConfirm')
            );
            if (!confirmed) {
              return;
            }

            setBusy('restore');
            try {
              await onRestore();
            } catch {
              // Handled by parent via toast.
            } finally {
              setBusy(null);
            }
          }}
          className="group rounded border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-500/10 px-4 py-4 text-left transition-all hover:bg-rose-100 dark:hover:bg-rose-500/20 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60"
        >
          <p className="text-[13px] font-bold text-rose-700 dark:text-rose-400 uppercase tracking-widest">{t('backup.restoreBackup')}</p>
          <p className="mt-1 text-[11px] font-semibold text-rose-500 dark:text-rose-500/70">{t('backup.overwriteData')}</p>
        </button>
      </div>
    </section>
  );
};