import type { Product } from '@shared/domain';

import { formatMoney } from '@renderer/lib/currency';
import { useI18n } from '../i18n';

type ProductCardProps = {
  product: Product;
  onAdd: (product: Product) => void;
};

// Generate a gradient based on product name for visual variety
const getGradient = (name: string): string => {
  const gradients = [
    'from-indigo-100 via-purple-50 to-pink-100',
    'from-emerald-100 via-teal-50 to-cyan-100',
    'from-amber-100 via-orange-50 to-rose-100',
    'from-sky-100 via-blue-50 to-indigo-100',
    'from-violet-100 via-purple-50 to-fuchsia-100',
    'from-rose-100 via-pink-50 to-orange-100',
    'from-teal-100 via-emerald-50 to-green-100',
    'from-blue-100 via-indigo-50 to-violet-100',
  ];
  const index = name.charCodeAt(0) % gradients.length;
  return gradients[index];
};

export const ProductCard = ({ product, onAdd }: ProductCardProps) => {
  const { isRTL } = useI18n();

  return (
    <button
      type="button"
      onClick={() => onAdd(product)}
      className={`group relative flex flex-col rounded bg-white dark:bg-slate-900/50 p-3.5 ${isRTL ? 'text-right' : 'text-left'} border border-slate-200 dark:border-slate-800 transition-all duration-150 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-slate-50 dark:hover:bg-slate-800/80 focus:outline-none focus:ring-1 focus:ring-indigo-500 active:scale-[0.98] overflow-hidden`}
    >
      <div className={`mb-2 aspect-video w-full overflow-hidden rounded-sm bg-slate-100 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center relative transition-colors`}>
        {/* Product initial */}
        <span className="text-3xl font-bold text-slate-300 dark:text-slate-600 transition-transform duration-150 group-hover:scale-105 group-hover:text-slate-400">
          {product.name.charAt(0).toUpperCase()}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between relative w-full">
        <div>
          <div className="flex items-start justify-between gap-1">
            <h3 className="line-clamp-2 text-[15px] font-bold tracking-tight text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-snug">{product.name}</h3>
            {product.sku && (
              <span className="shrink-0 rounded bg-slate-100 dark:bg-slate-900 px-1 py-0.5 text-[9px] font-bold tracking-widest uppercase text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800">
                {product.sku}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[10px] font-semibold text-slate-500 flex items-center gap-1 tracking-wider uppercase">
            {product.category}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-baseline gap-0.5">
            <span className="text-[15px] font-bold text-slate-900 dark:text-slate-100">
              {formatMoney(product.priceCents)}
            </span>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded bg-slate-100 dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 border border-slate-200 dark:border-slate-700 transition-all duration-150 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 group-active:scale-95">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
          </div>
        </div>
      </div>
    </button>
  );
};