import { useEffect } from 'react';
import toast from 'react-hot-toast';
import type { ReceiptPayload } from '@shared/domain';
import { InvoiceList } from '../components/invoice-list';
import { usePosStore } from '../stores/pos-store';
import { useI18n } from '../i18n';

const normalizeError = (error: unknown): string =>
  error instanceof Error ? error.message : 'Unexpected error';

const printReceipt = async (payload: ReceiptPayload): Promise<void> => {
  if (!window.rivo) {
    throw new Error('Secure preload API is unavailable.');
  }
  await window.rivo.printer.printReceipt(payload);
};

export const InvoicesPage = () => {
  const {
    invoices,
    session,
    loadTodayInvoices,
    voidInvoice,
    refundInvoice,
    getInvoiceReceipt
  } = usePosStore();

  const { t } = useI18n();

  useEffect(() => {
    const run = async () => {
      try {
        await loadTodayInvoices();
      } catch (error) {
        toast.error(normalizeError(error));
      }
    };
    void run();
  }, [loadTodayInvoices]);

  const canManage = session?.cashier.role === 'OWNER' || session?.cashier.role === 'MANAGER';

  const handleInvoiceAction = async (
    type: 'void' | 'refund',
    invoiceId: number
  ): Promise<void> => {
    const reason = window.prompt(
      type === 'void' ? t('invoices.viewInvoice') : t('invoices.viewInvoice'),
      ''
    );

    if (!reason || reason.trim().length < 3) {
      toast.error(t('errors.minLength', { min: '3' }));
      return;
    }

    try {
      if (type === 'void') {
        await voidInvoice(invoiceId, reason.trim());
        toast.success(t('common.success'));
      } else {
        await refundInvoice(invoiceId, reason.trim());
        toast.success(t('common.success'));
      }
    } catch (error) {
      toast.error(normalizeError(error));
    }
  };

  const handleReprintInvoice = async (invoiceId: number): Promise<void> => {
    try {
      const receipt = await getInvoiceReceipt(invoiceId);
      await printReceipt(receipt);
      toast.success(`${t('invoices.printInvoice')}: ${receipt.invoiceNo}`);
    } catch (error) {
      toast.error(normalizeError(error));
    }
  };

  return (
    <div className="flex flex-col h-full">
      <header className="shrink-0 mb-5 border-b border-slate-100 dark:border-slate-800/50 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[17px] font-bold text-slate-900 dark:text-white uppercase tracking-wider">{t('invoices.title')}</h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{t('invoices.subtitle')}</p>
          </div>
          <button
            onClick={() => void loadTodayInvoices()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
            {t('common.loading')}
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-auto">
        <InvoiceList
          invoices={invoices}
          canManage={canManage}
          onReprintInvoice={handleReprintInvoice}
          onVoidInvoice={(invoiceId) => handleInvoiceAction('void', invoiceId)}
          onRefundInvoice={(invoiceId) => handleInvoiceAction('refund', invoiceId)}
        />
      </div>
    </div>
  );
};