import type { InvoiceSummary } from '@shared/domain';

import { formatMoney } from '@renderer/lib/currency';
import { useI18n } from '@renderer/i18n';

type InvoiceListProps = {
  invoices: InvoiceSummary[];
  canManage: boolean;
  onReprintInvoice: (invoiceId: number) => Promise<void>;
  onVoidInvoice: (invoiceId: number) => Promise<void>;
  onRefundInvoice: (invoiceId: number) => Promise<void>;
};

const statusClassMap: Record<InvoiceSummary['status'], string> = {
  PAID: 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400',
  VOID: 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-400',
  REFUNDED: 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400'
};

export const InvoiceList = ({
  invoices,
  canManage,
  onReprintInvoice,
  onVoidInvoice,
  onRefundInvoice
}: InvoiceListProps) => {
  const { t } = useI18n();

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'PAID': return t('invoices.paid');
      case 'VOID': return t('invoices.void');
      case 'REFUNDED': return t('invoices.refunded');
      default: return status;
    }
  };

  return (
    <section className="rounded-md bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 relative transition-all duration-300">
      <div className="mb-5 flex items-end justify-between border-b border-slate-100 dark:border-slate-800/50 pb-4">
        <div>
          <h2 className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">{t('invoices.title')}</h2>
          <p className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('invoices.subtitle')}</p>
        </div>
        <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
          {invoices.length}
        </span>
      </div>

      <div className="max-h-80 space-y-2 overflow-auto pr-2 scrollbar-thin scrollbar-thumb-slate-200">
        {invoices.length === 0 ? (
          <div className="flex h-32 flex-col items-center justify-center rounded-md border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/20 text-center text-slate-500 dark:text-slate-400">
            <p className="text-[13px] font-semibold">{t('invoices.noInvoices')}</p>
          </div>
        ) : null}

        {invoices.map((invoice) => (
          <div key={invoice.id} className="rounded-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/30 p-3 transition-colors hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/80">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[13px] font-bold text-slate-900 dark:text-white">{invoice.invoiceNo}</p>
                <p className="mt-0.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {new Date(invoice.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
              <div className="text-right">
                <span
                  className={`inline-flex rounded px-1.5 py-0.5 text-[10px] font-black tracking-widest uppercase ${statusClassMap[invoice.status]}`}
                >
                  {getStatusLabel(invoice.status)}
                </span>
                <p className="mt-1 text-[15px] font-bold text-slate-900 dark:text-white">
                  {formatMoney(invoice.totalCents)}
                </p>
              </div>
            </div>

            <div className="mt-3 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800/50 pt-3">
              <button
                type="button"
                onClick={() => void onReprintInvoice(invoice.id)}
                className="rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-300 transition-colors hover:bg-slate-50 dark:hover:bg-slate-700"
              >
                {t('invoices.reprint')}
              </button>

              {canManage && invoice.status === 'PAID' ? (
                <>
                  <button
                    type="button"
                    onClick={() => void onRefundInvoice(invoice.id)}
                    className="rounded border border-amber-200 dark:border-amber-900/50 bg-white dark:bg-slate-800 px-3 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-400 transition-colors hover:bg-amber-50 dark:hover:bg-amber-900/20"
                  >
                    {t('invoices.refund')}
                  </button>
                  <button
                    type="button"
                    onClick={() => void onVoidInvoice(invoice.id)}
                    className="rounded border border-rose-200 dark:border-rose-900/50 bg-white dark:bg-slate-800 px-3 py-1 text-[11px] font-bold text-rose-700 dark:text-rose-400 transition-colors hover:bg-rose-50 dark:hover:bg-rose-900/20"
                  >
                    {t('invoices.void')}
                  </button>
                </>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};