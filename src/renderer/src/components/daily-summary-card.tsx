import type { DailySalesSummary } from '@shared/domain';

import { formatMoney } from '@renderer/lib/currency';
import { useI18n } from '@renderer/i18n';

type DailySummaryCardProps = {
  summary: DailySalesSummary | null;
};

export const DailySummaryCard = ({ summary }: DailySummaryCardProps) => {
  const { t } = useI18n();

  if (!summary) {
    return (
      <section className="shrink-0 rounded-md bg-white dark:bg-slate-900/50 p-4 border border-slate-200 dark:border-slate-800 relative overflow-hidden transition-all duration-300">

        <div className="relative">
          <h2 className="text-[15px] font-bold text-slate-900 dark:text-white uppercase tracking-wider">{t('dashboard.todayOverview')}</h2>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{t('dashboard.analyticsAfterShift')}</p>

          <div className="mt-4 flex items-center gap-3 p-3 rounded bg-slate-50 dark:bg-slate-800/20 border border-slate-200 dark:border-slate-800/50">
            <div className="w-9 h-9 shrink-0 rounded bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center border border-indigo-100 dark:border-indigo-500/20">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-indigo-500 dark:text-indigo-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
            </div>
            <div>
              <p className="text-[13px] font-semibold text-slate-900 dark:text-slate-100">{t('dashboard.noActiveShift')}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{t('dashboard.startShiftAnalytics')}</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="shrink-0 space-y-3 px-1">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-[15px] font-bold tracking-wider text-slate-900 dark:text-white uppercase">{t('dashboard.todayOverview')}</h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{t('dashboard.realtimeAnalytics')}</p>
        </div>
        <span className="flex items-center gap-1.5 rounded bg-indigo-600 px-2 py-1 text-[10px] font-bold tracking-widest uppercase text-white transition-colors hover:bg-indigo-700">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
          </svg>
          {t('dashboard.transactions', { count: summary.invoicesCount })}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* Gross Sales */}
        <div className="group relative overflow-hidden rounded-md bg-indigo-600 dark:bg-indigo-700 p-3 border border-indigo-500 transition-colors hover:bg-indigo-700">
          <div className="relative">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-5 h-5 rounded bg-white/20 dark:bg-white/10 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="white" className="h-3 w-3">
                  <path d="M1 4.75A.75.75 0 011.75 4h1.628a1.549 1.549 0 011.393.948l1.39 3.476a2.25 2.25 0 01-.127 1.935L4.407 9.72a11.042 11.042 0 005.457 5.457l1.36-2.027a2.25 2.25 0 011.935-.127l3.476 1.39a1.549 1.549 0 01.948 1.393v1.628a.75.75 0 01-.75.75A12.75 12.75 0 011 4.75z" />
                </svg>
              </div>
              <p className="text-[10px] font-bold tracking-widest uppercase text-white/90 dark:text-white/80">{t('dashboard.grossSales')}</p>
            </div>
            <p className="text-xl font-bold text-white">{formatMoney(summary.grossSalesCents)}</p>
          </div>
        </div>

        {/* Net Sales */}
        <div className="group relative overflow-hidden rounded-md bg-emerald-600 dark:bg-emerald-700 p-3 border border-emerald-500 transition-colors hover:bg-emerald-700">
          <div className="relative">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-5 h-5 rounded bg-white/20 dark:bg-white/10 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="white" className="h-3 w-3">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.798 6.45a1 1 0 00-1.596.89l.01 1.1L6 8.5a1 1 0 100 2l1.212-.04-.01 1.1a1 1 0 001.596.89l1.098-.74.78.69a1 1 0 001.324-1.324l-.69-.78.74-1.098a1 1 0 00-.89-1.596l-1.1.01L10 5.5a1 1 0 00-2 0l.04 1.212-1.1-.01-.042.748z" clipRule="evenodd" />
                </svg>
              </div>
              <p className="text-[10px] font-bold tracking-widest uppercase text-white/90 dark:text-white/80">{t('dashboard.netSales')}</p>
            </div>
            <p className="text-xl font-bold text-white">{formatMoney(summary.netSalesCents)}</p>
          </div>
        </div>

        {/* Tax */}
        <div className="group relative overflow-hidden rounded-md bg-white dark:bg-slate-900/50 p-3 border border-slate-200 dark:border-slate-800 transition-colors hover:border-amber-400 dark:hover:border-amber-500">
          <div className="relative">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-5 h-5 rounded bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center border border-amber-100 dark:border-amber-500/20">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3 text-amber-600 dark:text-amber-400">
                  <path fillRule="evenodd" d="M1 6.25A2.25 2.25 0 013.25 4h13.5A2.25 2.25 0 0119 6.25v7.5A2.25 2.25 0 0116.75 16H3.25A2.25 2.25 0 011 13.75v-7.5zM4.25 7a.75.75 0 01.75-.75h1a.75.75 0 01.75.75v1a.75.75 0 01-.75.75H5a.75.75 0 01-.75-.75V7zm4 0a.75.75 0 01.75-.75h1a.75.75 0 01.75.75v1a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75V7zm4 0a.75.75 0 01.75-.75h1a.75.75 0 01.75.75v1a.75.75 0 01-.75.75h-1a.75.75 0 01-.75-.75V7z" clipRule="evenodd" />
                </svg>
              </div>
              <p className="text-[10px] font-bold tracking-widest uppercase text-slate-500 dark:text-slate-400">{t('dashboard.collectedTax')}</p>
            </div>
            <p className="text-xl font-bold text-slate-900 dark:text-white">{formatMoney(summary.taxTotalCents)}</p>
          </div>
        </div>

        {/* Discounts */}
        <div className="group relative overflow-hidden rounded-md bg-white dark:bg-slate-900/50 p-3 border border-slate-200 dark:border-slate-800 transition-colors hover:border-rose-400 dark:hover:border-rose-500">
          <div className="relative">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-5 h-5 rounded bg-rose-50 dark:bg-rose-900/20 flex items-center justify-center border border-rose-100 dark:border-rose-500/20">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3 text-rose-600 dark:text-rose-400">
                  <path fillRule="evenodd" d="M10 2a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 2zm0 13a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 15zm0-8a3 3 0 100 6 3 3 0 000-6zm-5.658-2.658a.75.75 0 010 1.06l-1.06 1.061a.75.75 0 011.06 1.06l1.061-1.06a.75.75 0 000-1.061l-1.06-1.06zm11.314 0a.75.75 0 010 1.06l-1.06 1.06a.75.75 0 001.06 1.061l1.06-1.06a.75.75 0 000-1.061l-1.06-1.06zM5.906 13.596a.75.75 0 010-1.06l1.06-1.06a.75.75 0 111.061 1.06l-1.06 1.06a.75.75 0 01-1.061 0zm8.126-.06a.75.75 0 01-.75.75h-1.5a.75.75 0 010-1.5h1.5a.75.75 0 01.75.75z" clipRule="evenodd" />
                </svg>
              </div>
              <p className="text-[10px] font-bold tracking-widest uppercase text-slate-500 dark:text-slate-400">{t('dashboard.givenDiscounts')}</p>
            </div>
            <p className="text-xl font-bold text-rose-500 dark:text-rose-400">-{formatMoney(summary.discountTotalCents)}</p>
          </div>
        </div>
      </div>
    </section>
  );
};