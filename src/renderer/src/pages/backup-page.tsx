import toast from 'react-hot-toast';
import { BackupPanel } from '../components/backup-panel';
import { usePosStore } from '../stores/pos-store';
import { useI18n } from '../i18n';

const normalizeError = (error: unknown): string =>
  error instanceof Error ? error.message : 'Unexpected error';

const isCancelledAction = (error: unknown): boolean =>
  error instanceof Error && error.message.toLowerCase().includes('cancelled');

export const BackupPage = () => {
  const { session, createBackup, restoreBackup } = usePosStore();
  const { t } = useI18n();

  if (session?.cashier.role !== 'OWNER') {
    return (
      <div className="flex flex-col h-full items-center justify-center">
        <div className="text-center">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-16 h-16 mx-auto text-slate-300 mb-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
          </svg>
          <h2 className="text-lg font-semibold text-slate-900 mb-1">{t('errors.unauthorized')}</h2>
          <p className="text-sm text-slate-500">{t('backup.noBackups')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <header className="shrink-0 mb-5 border-b border-slate-100 dark:border-slate-800/50 pb-4">
        <div>
          <h1 className="text-[17px] font-bold text-slate-900 dark:text-white uppercase tracking-wider">{t('backup.title')}</h1>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{t('backup.subtitle')}</p>
        </div>
      </header>

      <div className="flex-1 overflow-auto">
        <BackupPanel
          onCreate={async () => {
            try {
              const result = await createBackup();
              toast.success(`${t('backup.backupCreated')}: ${result.fileName}`);
            } catch (error) {
              if (isCancelledAction(error)) {
                return;
              }
              toast.error(normalizeError(error));
            }
          }}
          onRestore={async () => {
            try {
              const result = await restoreBackup();
              toast.success(`${t('backup.backupRestored')}: ${result.fileName}`);
            } catch (error) {
              if (isCancelledAction(error)) {
                return;
              }
              toast.error(normalizeError(error));
            }
          }}
        />
      </div>
    </div>
  );
};