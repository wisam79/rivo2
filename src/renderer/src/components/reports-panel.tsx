import { useMemo, useState } from 'react';

import type {
  DateRangeReportInput,
  DateRangeReportResult,
  InvoiceStatus
} from '@shared/domain';

import { formatMoney } from '@renderer/lib/currency';
import { useI18n } from '@renderer/i18n';

type ReportsPanelProps = {
  data: DateRangeReportResult | null;
  onLoad: (input: DateRangeReportInput) => Promise<void>;
};

const toCsvSafe = (value: string): string => `"${value.replace(/"/g, '""')}"`;

const dateDaysAgo = (days: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
};

const todayDate = (): string => new Date().toISOString().slice(0, 10);

const statusOptions: Array<DateRangeReportInput['status']> = ['ALL', 'PAID', 'VOID', 'REFUNDED'];

const statusBadgeClass: Record<InvoiceStatus, string> = {
  PAID: 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400',
  VOID: 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-400',
  REFUNDED: 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400'
};

export const ReportsPanel = ({ data, onLoad }: ReportsPanelProps) => {
  const [fromDate, setFromDate] = useState<string>(dateDaysAgo(7));
  const [toDate, setToDate] = useState<string>(todayDate());
  const [status, setStatus] = useState<DateRangeReportInput['status']>('ALL');
  const [loading, setLoading] = useState(false);
  const { t } = useI18n();

  const filename = useMemo(() => `rivo-report-${fromDate}-to-${toDate}.csv`, [fromDate, toDate]);

  const exportCsv = () => {
    if (!data) {
      return;
    }

    const header = [
      t('reports.invoiceNo'),
      t('reports.status'),
      t('reports.cashier'),
      t('reports.createdAt'),
      t('reports.totalCents'),
      t('reports.totalFormatted')
    ];

    const lines = data.rows.map((row) => [
      row.invoiceNo,
      row.status,
      row.cashierName,
      new Date(row.createdAt).toISOString(),
      String(row.totalCents),
      formatMoney(row.totalCents)
    ]);

    const csv = [header, ...lines]
      .map((cells) => cells.map((cell) => toCsvSafe(cell)).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getStatusLabel = (s: string) => {
    switch (s) {
      case 'ALL': return t('reports.allStatus');
      case 'PAID': return t('reports.paid');
      case 'VOID': return t('reports.void');
      case 'REFUNDED': return t('reports.refunded');
      default: return s;
    }
  };

  return (
    <section className="rounded-md bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 relative transition-all duration-300">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/50 pb-4">
        <div>
          <h2 className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">{t('reports.title')}</h2>
          <p className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('reports.subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          disabled={!data || data.rows.length === 0}
          className="flex items-center gap-1.5 rounded bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 transition-colors hover:bg-slate-200 dark:hover:bg-slate-700 active:bg-slate-300 dark:active:bg-slate-600 disabled:pointer-events-none disabled:opacity-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-3.5 w-3.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
          </svg>
          {t('reports.exportCsv')}
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-4 rounded-md bg-slate-50 dark:bg-slate-800/30 p-4 border border-slate-200 dark:border-slate-800">
        <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest">
          {t('reports.startDate')}
          <input
            type="date"
            value={fromDate}
            onChange={(event) => setFromDate(event.target.value)}
            className="mt-1.5 w-full rounded-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-[13px] font-semibold text-slate-900 dark:text-white outline-none transition-colors focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 color-scheme-light dark:color-scheme-dark"
          />
        </label>
        <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest">
          {t('reports.endDate')}
          <input
            type="date"
            value={toDate}
            onChange={(event) => setToDate(event.target.value)}
            className="mt-1.5 w-full rounded-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-[13px] font-semibold text-slate-900 dark:text-white outline-none transition-colors focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 color-scheme-light dark:color-scheme-dark"
          />
        </label>
        <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest">
          {t('reports.status')}
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as DateRangeReportInput['status'])}
            className="mt-1.5 w-full rounded-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-[13px] font-semibold text-slate-900 dark:text-white outline-none transition-colors focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          >
            {statusOptions.map((opt) => (
              <option key={opt} value={opt}>
                {getStatusLabel(opt)}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-end mt-1.5">
          <button
            type="button"
            disabled={loading}
            onClick={async () => {
              setLoading(true);
              try {
                await onLoad({ fromDate, toDate, status });
              } finally {
                setLoading(false);
              }
            }}
            className="w-full rounded bg-slate-900 dark:bg-indigo-600 px-4 py-2 text-[13px] font-bold text-white transition-colors hover:bg-black dark:hover:bg-indigo-700 active:bg-slate-800 disabled:pointer-events-none disabled:opacity-50"
          >
            {loading ? t('common.loading') : t('reports.runReport')}
          </button>
        </div>
      </div>

      {
        data ? (
          <div className="mt-8 space-y-6">
            <div className="grid gap-3 sm:grid-cols-4">
              <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 text-center">
                <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">{t('reports.totalInvoices')}</p>
                <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{data.summary.invoicesCount}</p>
              </div>
              <div className="rounded-md border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50 dark:bg-emerald-500/5 p-4 text-center">
                <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-600/70 dark:text-emerald-500/70">{t('reports.paidNet')}</p>
                <p className="mt-1 text-xl font-bold text-emerald-600 dark:text-emerald-500">{formatMoney(data.summary.netSalesCents)}</p>
              </div>
              <div className="rounded-md border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-500/5 p-4 text-center">
                <p className="text-[11px] font-bold uppercase tracking-widest text-rose-600/70 dark:text-rose-500/70">{t('reports.voids')}</p>
                <p className="mt-1 text-xl font-bold text-rose-600 dark:text-rose-500">{data.summary.voidCount}</p>
              </div>
              <div className="rounded-md border border-amber-200 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-500/5 p-4 text-center">
                <p className="text-[11px] font-bold uppercase tracking-widest text-amber-600/70 dark:text-amber-500/70">{t('reports.refunds')}</p>
                <p className="mt-1 text-xl font-bold text-amber-600 dark:text-amber-500">{data.summary.refundedCount}</p>
              </div>
            </div>

            <div className="max-h-96 space-y-1.5 overflow-auto pr-2 scrollbar-thin scrollbar-thumb-slate-200">
              {data.rows.length === 0 ? (
                <div className="flex h-32 flex-col items-center justify-center rounded-md border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/20 text-center text-slate-500 dark:text-slate-400">
                  <p className="text-[13px] font-semibold">{t('reports.noData')}</p>
                </div>
              ) : null}
              {data.rows.map((row) => (
                <div key={row.invoiceId} className="flex items-center justify-between gap-4 rounded bg-white dark:bg-slate-800/30 px-4 py-3 border border-slate-200 dark:border-slate-800 transition-colors hover:border-indigo-200 dark:hover:border-indigo-800 hover:bg-slate-50 dark:hover:bg-slate-800/80">
                  <div>
                    <p className="text-[13px] font-bold text-slate-900 dark:text-white">{row.invoiceNo}</p>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-3 w-3">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                        </svg>
                        {row.cashierName}
                      </span>
                      <span>•</span>
                      <span>
                        {new Date(row.createdAt).toLocaleString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide ${statusBadgeClass[row.status]}`}>
                      {getStatusLabel(row.status)}
                    </span>
                    <p className="mt-1 text-[15px] font-bold text-slate-900 dark:text-white">
                      {formatMoney(row.totalCents)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-6 flex h-32 flex-col items-center justify-center rounded-md border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/20 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="mb-2 h-6 w-6 text-slate-400 dark:text-slate-500">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z" />
            </svg>
            <p className="text-[13px] font-semibold text-slate-500 dark:text-slate-400">{t('reports.runToDisplay')}</p>
          </div>
        )
      }
    </section>
  );
};