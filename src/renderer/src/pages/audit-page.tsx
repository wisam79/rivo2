import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { AuditLogList } from '../components/audit-log-list';
import { usePosStore } from '../stores/pos-store';
import { useI18n } from '../i18n';

const normalizeError = (error: unknown): string =>
  error instanceof Error ? error.message : 'Unexpected error';

export const AuditPage = () => {
  const { audits, loadDashboard, session } = usePosStore();
  const { t } = useI18n();

  useEffect(() => {
    if (!session) return;
    const run = async () => {
      try {
        await loadDashboard();
      } catch (error) {
        toast.error(normalizeError(error));
      }
    };
    void run();
  }, [session?.cashier.id, loadDashboard]);

  return (
    <div className="flex flex-col h-full">
      <header className="shrink-0 mb-5 border-b border-slate-100 dark:border-slate-800/50 pb-4">
        <div>
          <h1 className="text-[17px] font-bold text-slate-900 dark:text-white uppercase tracking-wider">{t('audit.title')}</h1>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{t('audit.subtitle')}</p>
        </div>
      </header>

      <div className="flex-1 overflow-auto pr-2 scrollbar-thin scrollbar-thumb-slate-200">
        <AuditLogList logs={audits} />
      </div>
    </div>
  );
};