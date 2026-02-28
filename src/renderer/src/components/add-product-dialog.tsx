import * as Dialog from '@radix-ui/react-dialog';
import { type FormEvent, useState } from 'react';
import toast from 'react-hot-toast';
import { useI18n } from '../i18n';

type AddProductDialogProps = {
  canOpen: boolean;
  onSubmit: (input: {
    name: string;
    sku?: string | null;
    category?: string;
    priceCents: number;
  }) => Promise<void>;
};

const toCents = (amountText: string): number => {
  const number = Number(amountText);
  if (!Number.isFinite(number) || number <= 0) {
    throw new Error('Price must be greater than zero.');
  }
  return Math.round(number * 100);
};

export const AddProductDialog = ({ canOpen, onSubmit }: AddProductDialogProps) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState('General');
  const [price, setPrice] = useState('');
  const [saving, setSaving] = useState(false);

  const { t, isRTL } = useI18n();

  const reset = () => {
    setName('');
    setSku('');
    setCategory('General');
    setPrice('');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      await onSubmit({
        name,
        sku: sku || null,
        category,
        priceCents: toCents(price)
      });
      toast.success(t('products.productCreated'));
      reset();
      setOpen(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create product';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          disabled={!canOpen}
          title={canOpen ? t('pos.addProduct') : t('pos.addProduct')}
          className="inline-flex items-center gap-1.5 rounded bg-indigo-600 dark:bg-indigo-500 px-4 py-2.5 text-[12px] font-bold text-white transition-colors hover:bg-indigo-700 dark:hover:bg-indigo-600 active:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50 tracking-wider uppercase"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
            <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
          </svg>
          {t('pos.addProduct')}
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm animate-fade-in z-50" />
        <Dialog.Content className="fixed left-1/2 top-1/2 w-[92vw] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl animate-scale-in z-50 flex flex-col" dir={isRTL ? 'rtl' : 'ltr'}>
          {/* Header */}
          <div className="flex items-center justify-between p-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
            <div>
              <Dialog.Title className="text-[13px] font-bold tracking-wider uppercase text-slate-900 dark:text-white">
                {t('pos.addProductTitle')}
              </Dialog.Title>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                className="rounded p-2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                aria-label="Close"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
                  <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                </svg>
              </button>
            </Dialog.Close>
          </div>

          <form className="p-4 flex flex-col gap-4" onSubmit={(event) => void handleSubmit(event)}>
            <div>
              <label className="block">
                <span className="mb-1.5 block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest">{t('pos.productName')}</span>
                <input
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder={t('pos.productNamePlaceholder')}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-3 text-[14px] font-semibold text-slate-900 dark:text-white outline-none transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <label className="block">
                <span className="mb-1.5 block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest">{t('pos.category')}</span>
                <input
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  placeholder={t('pos.categoryPlaceholder')}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-3 text-[14px] font-semibold text-slate-900 dark:text-white outline-none transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest">{t('pos.productSku')}</span>
                <input
                  value={sku}
                  onChange={(event) => setSku(event.target.value)}
                  placeholder={t('pos.productSkuPlaceholder')}
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-3 text-[14px] font-semibold text-slate-900 dark:text-white outline-none transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 uppercase"
                />
              </label>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest">{t('pos.productPrice')}</span>
              <div className="relative">
                <span className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-[12px] font-bold text-slate-400 dark:text-slate-500`}>
                  {isRTL ? 'ر.س' : '$'}
                </span>
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  placeholder={t('pos.productPricePlaceholder')}
                  className={`w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} py-3 text-[14px] font-semibold text-slate-900 dark:text-white outline-none transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500`}
                />
              </div>
            </label>

            <div className="mt-4 flex justify-end gap-2 p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 -ml-4 -mr-4 -mb-4">
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-5 py-2.5 text-[13px] font-bold text-slate-700 dark:text-slate-300 transition-colors hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  {t('common.cancel')}
                </button>
              </Dialog.Close>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-1.5 rounded bg-indigo-600 dark:bg-indigo-500 px-5 py-2.5 text-[13px] font-bold text-white transition-colors hover:bg-indigo-700 dark:hover:bg-indigo-600 disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <svg className="animate-spin h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {t('common.loading')}
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
                      <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                    </svg>
                    {t('common.add')}
                  </>
                )}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root >
  );
};