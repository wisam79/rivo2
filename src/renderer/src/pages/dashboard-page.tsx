import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { formatMoney } from '../lib/currency';
import { DailySummaryCard } from '../components/daily-summary-card';
import { usePosStore } from '../stores/pos-store';
import { useI18n } from '../i18n';

const normalizeError = (error: unknown): string =>
  error instanceof Error ? error.message : 'Unexpected error';

export const DashboardPage = () => {
  const { summary, session, invoices, audits, loadDashboard, loadTodayInvoices } = usePosStore();
  const { t, isRTL } = useI18n();

  useEffect(() => {
    if (!session) return;
    void Promise.all([loadDashboard(), loadTodayInvoices()]);
  }, [session?.cashier.id, loadDashboard, loadTodayInvoices]);

  const handleRefresh = async () => {
    try {
      await Promise.all([loadDashboard(), loadTodayInvoices()]);
      toast.success(t('common.success'));
    } catch (error) {
      toast.error(normalizeError(error));
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <header className="shrink-0 mb-4 border-b border-slate-100 dark:border-slate-800/50 pb-4">
        <div className="flex items-center justify-between px-1">
          <div>
            <h1 className="text-[17px] font-bold text-slate-900 dark:text-white uppercase tracking-wider">{t('dashboard.title')}</h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{t('auth.welcomeBack')}, {session?.cashier.name ?? 'User'}</p>
          </div>
          <button
            onClick={() => void handleRefresh()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-300 transition-colors hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-slate-300 dark:hover:border-slate-600 active:bg-slate-100 dark:active:bg-slate-600"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
            {t('common.loading')}
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-hidden flex flex-col gap-4">
        <DailySummaryCard summary={summary} />

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 px-1 -mt-2">
          {/* Today's Sales */}
          <div className="group relative overflow-hidden rounded-md bg-white dark:bg-slate-900/50 p-3 border border-slate-200 dark:border-slate-800 transition-colors hover:border-indigo-400 dark:hover:border-indigo-500">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{t('dashboard.todaySales')}</p>
                <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{summary?.invoicesCount ?? 0}</p>
                <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mt-1 flex items-center gap-1">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3">
                    <path fillRule="evenodd" d="M2 10a8 8 0 1116 0 8 8 0 01-16 0zm8-6a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 4z" clipRule="evenodd" />
                  </svg>
                  {t('dashboard.transactions')}
                </p>
              </div>
              <div className="w-8 h-8 rounded bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-500/20">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941" />
                </svg>
              </div>
            </div>
          </div>

          {/* Active Shift */}
          <div className="group relative overflow-hidden rounded-md bg-white dark:bg-slate-900/50 p-3 border border-slate-200 dark:border-slate-800 transition-colors hover:border-indigo-400 dark:hover:border-indigo-500">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{t('shift.openShift')}</p>
                <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{session?.activeShift ? `#${session.activeShift.id}` : t('common.none')}</p>
                <p className="text-[10px] text-sky-600 dark:text-sky-400 font-bold mt-1 flex items-center gap-1 uppercase tracking-widest">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
                  {session?.activeShift ? t('users.active') : t('common.loading')}
                </p>
              </div>
              <div className="w-8 h-8 rounded bg-sky-50 dark:bg-sky-500/10 flex items-center justify-center text-sky-600 dark:text-sky-400 border border-sky-100 dark:border-sky-500/20">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Logged in as */}
          <div className="group relative overflow-hidden rounded-md bg-white dark:bg-slate-900/50 p-3 border border-slate-200 dark:border-slate-800 transition-colors hover:border-indigo-400 dark:hover:border-indigo-500">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{t('users.userName')}</p>
                <p className="text-[15px] font-bold text-slate-900 dark:text-white mt-1 truncate max-w-[140px]">{session?.cashier.name ?? 'Unknown'}</p>
                <p className="text-[10px] text-violet-600 dark:text-violet-400 font-bold mt-1 uppercase tracking-widest">
                  {session?.cashier.role === 'OWNER' ? t('users.owner') :
                    session?.cashier.role === 'MANAGER' ? t('users.manager') :
                      session?.cashier.role === 'CASHIER' ? t('users.cashier') :
                        'N/A'}
                </p>
              </div>
              <div className="w-8 h-8 rounded bg-violet-50 dark:bg-violet-500/10 flex items-center justify-center text-violet-600 dark:text-violet-400 font-bold border border-violet-100 dark:border-violet-500/20">
                {session?.cashier.name?.charAt(0).toUpperCase() ?? '?'}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="group relative overflow-hidden rounded-md bg-indigo-600 p-3 border border-indigo-500 transition-colors hover:bg-indigo-700">
            <div className="flex flex-col h-full justify-between">
              <div>
                <p className="text-[10px] font-bold text-indigo-200 uppercase tracking-widest">{t('dashboard.quickStats')}</p>
                <p className="text-[15px] font-bold text-white mt-1">{t('pos.title')}</p>
              </div>
              <a href="#/pos" className="inline-flex items-center gap-1 mt-2 text-[11px] font-bold text-indigo-100 hover:text-white transition-colors">
                {t('nav.pos')}
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3">
                  <path fillRule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clipRule="evenodd" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 gap-3 px-1 pb-2">

          {/* Recent Transactions */}
          <div className="flex flex-col rounded-md bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 p-3">
            <div className="flex items-center justify-between mb-3 border-b border-slate-100 dark:border-slate-800/50 pb-2">
              <div>
                <h3 className="text-[13px] font-bold text-slate-900 dark:text-white">{t('dashboard.recentTransactions')}</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{t('invoices.subtitle')}</p>
              </div>
              <a href="#/invoices" className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 transition-colors">
                {t('common.all')}
              </a>
            </div>

            <div className="flex-1 overflow-auto min-h-0 space-y-1.5 pr-1 scrollbar-thin scrollbar-thumb-slate-200">
              {invoices.length === 0 ? (
                <div className="flex h-24 items-center justify-center rounded border border-dashed border-slate-200 dark:border-slate-700">
                  <p className="text-[12px] font-bold text-slate-400 dark:text-slate-500">{t('dashboard.noTransactions')}</p>
                </div>
              ) : (
                invoices.slice(0, 5).map(inv => (
                  <div key={inv.id} className="flex items-center justify-between gap-3 p-2 rounded bg-slate-50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800/50 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 shrink-0 rounded bg-white dark:bg-slate-900 flex items-center justify-center text-slate-400 border border-slate-200 dark:border-slate-700">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.306a11.95 11.95 0 015.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941" />
                        </svg>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[12px] font-bold text-slate-900 dark:text-white truncate">{inv.invoiceNo}</p>
                        <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                          {new Date(inv.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[13px] font-bold text-slate-900 dark:text-white">{formatMoney(inv.totalCents)}</p>
                      <span className={`inline-flex rounded px-1.5 py-0.5 text-[9px] font-bold tracking-widest uppercase mt-0.5 ${inv.status === 'PAID' ? 'bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-400' :
                        inv.status === 'VOID' ? 'bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-500/10 dark:border-rose-500/20 dark:text-rose-400' :
                          'bg-amber-50 border border-amber-200 text-amber-700 dark:bg-amber-500/10 dark:border-amber-500/20 dark:text-amber-400'
                        }`}>
                        {inv.status === 'PAID' ? t('invoices.paid') : inv.status === 'VOID' ? t('invoices.void') : t('invoices.refunded')}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="flex flex-col rounded-md bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 p-3">
            <div className="flex items-center justify-between mb-3 border-b border-slate-100 dark:border-slate-800/50 pb-2">
              <div>
                <h3 className="text-[13px] font-bold text-slate-900 dark:text-white">{t('audit.title')}</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{t('audit.subtitle')}</p>
              </div>
              <a href="#/audit" className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 transition-colors">
                {t('common.all')}
              </a>
            </div>

            <div className={`flex-1 overflow-auto min-h-0 space-y-2 relative ${isRTL ? 'pr-2 pl-1' : 'pl-2 pr-1'} scrollbar-thin scrollbar-thumb-slate-200`}>
              <div className={`absolute ${isRTL ? 'right-[23px]' : 'left-[23px]'} top-2 bottom-4 w-px bg-slate-200 dark:bg-slate-800`} />
              {audits.length === 0 ? (
                <div className="flex h-24 items-center justify-center rounded border border-dashed border-slate-200 dark:border-slate-700">
                  <p className="text-[12px] font-bold text-slate-400 dark:text-slate-500">{t('audit.noActivity')}</p>
                </div>
              ) : (
                audits.slice(0, 5).map(log => (
                  <div key={log.id} className="relative flex items-start gap-2.5">
                    <div className="relative z-10 w-7 h-7 shrink-0 rounded bg-white dark:bg-slate-900 flex items-center justify-center border border-slate-200 dark:border-slate-700">
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500" />
                    </div>
                    <div className="flex-1 pt-0.5 min-w-0">
                      <div className="flex flex-col">
                        <p className="text-[12px] font-bold text-slate-900 dark:text-slate-100 truncate">{log.action}</p>
                        <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                          {t('audit.entityInfo', { entity: log.entity, id: log.entityId ?? '-', userId: log.actorUserId })}
                        </p>
                      </div>
                    </div>
                    <div className="pt-0.5 shrink-0">
                      <p className="text-[10px] font-bold tracking-widest text-slate-400">
                        {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};