import toast from 'react-hot-toast';
import { ReportsPanel } from '../components/reports-panel';
import { usePosStore } from '../stores/pos-store';
import { useI18n } from '../i18n';
import type { DateRangeReportInput } from '@shared/domain';

const normalizeError = (error: unknown): string =>
  error instanceof Error ? error.message : 'Unexpected error';

export const ReportsPage = () => {
  const { rangeReport, loadRangeReport } = usePosStore();
  const { t } = useI18n();

  const handleLoad = async (input: DateRangeReportInput) => {
    try {
      await loadRangeReport(input);
    } catch (error) {
      toast.error(normalizeError(error));
      throw error;
    }
  };

  return (
    <div className="flex flex-col h-full">
      <header className="shrink-0 mb-5 border-b border-slate-100 dark:border-slate-800/50 pb-4">
        <div>
          <h1 className="text-[17px] font-bold text-slate-900 dark:text-white uppercase tracking-wider">{t('reports.title')}</h1>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{t('reports.subtitle')}</p>
        </div>
      </header>

      <div className="flex-1 overflow-auto pr-2 scrollbar-thin scrollbar-thumb-slate-200">
        <ReportsPanel data={rangeReport} onLoad={handleLoad} />
      </div>
    </div>
  );
};