import { formatMoney } from '@renderer/lib/currency';
import { useI18n } from '../i18n';

type CartLine = {
  productId: number;
  name: string;
  qty: number;
  unitPriceCents: number;
  lineTotalCents: number;
};

type CartSummaryProps = {
  lines: CartLine[];
  subtotalCents: number;
  discountCents: number;
  taxCents: number;
  totalCents: number;
  onInc: (productId: number) => void;
  onDec: (productId: number) => void;
  onRemove: (productId: number) => void;
  onCheckout: () => Promise<void>;
  disabled?: boolean;
};

export const CartSummary = ({
  lines,
  subtotalCents,
  discountCents,
  taxCents,
  totalCents,
  onInc,
  onDec,
  onRemove,
  onCheckout,
  disabled
}: CartSummaryProps) => {
  const { t, isRTL } = useI18n();

  const getItemText = () => {
    const count = lines.length;
    if (count === 1) {
      return t('cart.items');
    }
    return t('cart.items_plural');
  };

  return (
    <aside className="flex h-full flex-col bg-transparent px-3 py-3">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
        <div>
          <h2 className="text-[15px] font-bold tracking-wider text-slate-900 dark:text-white uppercase">{t('cart.title')}</h2>
        </div>
        <div className="flex flex-col items-end">
          <span className="rounded bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 px-2 py-0.5 text-[10px] tracking-widest uppercase font-bold border border-indigo-100 dark:border-indigo-500/20">
            {lines.length} {getItemText()}
          </span>
        </div>
      </div>

      {/* Cart Items */}
      <div className={`flex-1 space-y-2 overflow-auto scrollbar-thin scrollbar-thumb-slate-200 ${isRTL ? 'pl-1' : 'pr-1'}`}>
        {lines.length === 0 ? (
          <div className="flex h-24 flex-col items-center justify-center rounded border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-center">
            <p className="text-[12px] font-bold text-slate-500 dark:text-slate-400">{t('cart.empty')}</p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{t('cart.addProducts')}</p>
          </div>
        ) : null}

        {lines.map((line, index) => (
          <div
            key={line.productId}
            className="group relative rounded bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 p-2.5 transition-colors hover:border-indigo-400 dark:hover:border-indigo-500"
          >
            {/* Product indicator */}
            <div className={`absolute ${isRTL ? 'right-0' : 'left-0'} top-0 bottom-0 w-[3px] rounded bg-transparent group-hover:bg-indigo-500 transition-colors`} />

            <div className={`flex items-start justify-between gap-2 ${isRTL ? 'pr-2' : 'pl-2'}`}>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-slate-900 dark:text-white line-clamp-1 group-hover:text-indigo-700 dark:group-hover:text-indigo-400 transition-colors">{line.name}</p>
                <p className="text-[11px] font-medium text-slate-400 mt-0.5 flex items-center gap-1">
                  <span className="text-indigo-600 dark:text-indigo-400">{formatMoney(line.unitPriceCents)}</span>
                  <span className="text-slate-300 dark:text-slate-600">×</span>
                  <span className="dark:text-slate-300">{line.qty}</span>
                </p>
              </div>
              <button
                type="button"
                title="Remove Item"
                aria-label="Remove Item"
                onClick={() => onRemove(line.productId)}
                className="opacity-0 group-hover:opacity-100 transition-all duration-150 rounded bg-rose-50 dark:bg-rose-500/10 p-2 text-rose-400 dark:text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-500/20 hover:text-rose-600 dark:hover:text-rose-400"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
                  <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.52.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 00-1.5.06l.3 7.5a.75.75 0 101.5-.06l-.3-7.5zm4.34.06a.75.75 0 10-1.5-.06l-.3 7.5a.75.75 0 101.5.06l.3-7.5z" clipRule="evenodd" />
                </svg>
              </button>
            </div>

            <div className={`mt-2 flex items-center justify-between ${isRTL ? 'pr-2' : 'pl-2'}`}>
              <div className="flex items-center gap-1 rounded bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  title="Decrease Quantity"
                  aria-label="Decrease Quantity"
                  onClick={() => onDec(line.productId)}
                  className="flex h-9 w-9 items-center justify-center text-slate-500 dark:text-slate-400 transition-colors hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-slate-200 active:bg-slate-300 dark:active:bg-slate-600"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                    <path fillRule="evenodd" d="M4 10a.75.75 0 01.75-.75h10.5a.75.75 0 010 1.5H4.75A.75.75 0 014 10z" clipRule="evenodd" />
                  </svg>
                </button>
                <span className="w-8 text-center text-[14px] font-bold text-slate-900 dark:text-white border-x border-slate-200 dark:border-slate-700">{line.qty}</span>
                <button
                  type="button"
                  title="Increase Quantity"
                  aria-label="Increase Quantity"
                  onClick={() => onInc(line.productId)}
                  className="flex h-9 w-9 items-center justify-center text-indigo-600 dark:text-indigo-400 transition-colors hover:bg-indigo-50 dark:hover:bg-indigo-500/10 active:bg-indigo-100 dark:active:bg-indigo-500/20"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                    <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
                  </svg>
                </button>
              </div>
              <span className="text-[13px] font-bold text-slate-900 dark:text-white">
                {formatMoney(line.lineTotalCents)}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 shrink-0 bg-slate-50 dark:bg-slate-900/50 p-3 border-t border-slate-200 dark:border-slate-800 -mx-3 -mb-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-semibold">
            <span className="text-slate-500 dark:text-slate-400 uppercase tracking-widest">{t('cart.subtotal')}</span>
            <span className="font-bold text-slate-800 dark:text-slate-200">{formatMoney(subtotalCents)}</span>
          </div>
          {discountCents > 0 && (
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="text-slate-500 dark:text-slate-400 uppercase tracking-widest">{t('common.discount')}</span>
              <span className="font-bold text-rose-500 dark:text-rose-400">-{formatMoney(discountCents)}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-[11px] font-semibold">
            <span className="text-slate-500 dark:text-slate-400 uppercase tracking-widest">{t('cart.tax')}</span>
            <span className="font-bold text-slate-800 dark:text-slate-200">{formatMoney(taxCents)}</span>
          </div>
        </div>

        <div className="my-3 h-px w-full border-t border-dashed border-slate-200 dark:border-slate-700" />

        <div className="flex items-center justify-between mb-3">
          <span className="text-[13px] font-bold text-slate-900 dark:text-white uppercase tracking-wider">{t('cart.total')}</span>
          <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
            {formatMoney(totalCents)}
          </span>
        </div>

        <button
          type="button"
          disabled={disabled || lines.length === 0}
          onClick={() => void onCheckout()}
          className="flex w-full items-center justify-center gap-2 rounded bg-indigo-600 py-4 px-4 font-bold text-white transition-colors hover:bg-indigo-700 active:bg-indigo-800 disabled:pointer-events-none disabled:opacity-50"
        >
          <span className="flex items-center gap-2 text-[15px] tracking-wide uppercase">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="h-5 w-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
            {t('cart.checkout')}
          </span>
        </button>
      </div>
    </aside>
  );
};