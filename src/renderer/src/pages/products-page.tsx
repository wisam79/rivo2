import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { AddProductDialog } from '../components/add-product-dialog';
import { usePosStore } from '../stores/pos-store';
import { useI18n } from '../i18n';
import { formatMoney } from '../lib/currency';

const normalizeError = (error: unknown): string =>
  error instanceof Error ? error.message : 'Unexpected error';

export const ProductsPage = () => {
  const {
    products,
    loading,
    session,
    loadProducts,
    createProduct
  } = usePosStore();

  const [search, setSearch] = useState('');
  const { t, isRTL } = useI18n();

  useEffect(() => {
    const run = async () => {
      try {
        await loadProducts('');
      } catch (error) {
        toast.error(normalizeError(error));
      }
    };
    void run();
  }, [loadProducts]);

  const canManageCatalog = session?.cashier.role === 'OWNER' || session?.cashier.role === 'MANAGER';

  const handleSearch = async () => {
    try {
      await loadProducts(search);
    } catch (error) {
      toast.error(normalizeError(error));
    }
  };

  const handleCreateProduct = async (input: {
    name: string;
    sku?: string | null;
    category?: string;
    priceCents: number;
  }) => {
    await createProduct(input);
    toast.success(t('products.productCreated'));
  };

  // Get unique categories
  const categories = [...new Set(products.map(p => p.category).filter(Boolean))];
  const activeProducts = products.filter(p => p.isActive).length;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <header className="shrink-0 mb-5 border-b border-slate-100 dark:border-slate-800/50 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[17px] font-bold text-slate-900 dark:text-white uppercase tracking-wider">{t('products.title')}</h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{t('products.subtitle')}</p>
          </div>
          <AddProductDialog canOpen={canManageCatalog} onSubmit={handleCreateProduct} />
        </div>
      </header>

      {/* Search Bar */}
      <div className="shrink-0 mb-5">
        <div className="flex flex-wrap items-center gap-2 rounded-md bg-white dark:bg-slate-900/50 p-2.5 border border-slate-200 dark:border-slate-800">
          <div className="flex-1 relative min-w-[200px]">
            <div className={`pointer-events-none absolute inset-y-0 ${isRTL ? 'right-0' : 'left-0'} flex items-center ${isRTL ? 'pr-3' : 'pl-3'}`}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4 w-4 text-slate-400 dark:text-slate-500">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
            </div>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void handleSearch()}
              placeholder={t('pos.searchProducts')}
              className={`w-full rounded-sm border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 py-2 ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} text-[13px] font-semibold text-slate-900 dark:text-white outline-none transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500`}
            />
          </div>
          <button
            type="button"
            onClick={() => void handleSearch()}
            className="inline-flex items-center gap-1.5 rounded bg-slate-900 dark:bg-indigo-600 px-4 py-2 text-[13px] font-bold text-white transition-colors hover:bg-black dark:hover:bg-indigo-700 active:bg-slate-800"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
              <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clipRule="evenodd" />
            </svg>
            {t('common.search')}
          </button>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              void loadProducts('');
            }}
            className="rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-[13px] font-bold text-slate-700 dark:text-slate-300 transition-colors hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            {t('common.reset')}
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="shrink-0 grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 relative overflow-hidden">
          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{t('dashboard.products')}</p>
              <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{products.length}</p>
            </div>
            <div className="w-8 h-8 rounded bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                <path fillRule="evenodd" d="M10 1a.75.75 0 01.75.75v2.5a.75.75 0 01-1.5 0v-2.5A.75.75 0 0110 1zM10 6a.75.75 0 01.75.75v2.5a.75.75 0 01-1.5 0v-2.5A.75.75 0 0110 6zM10 11a.75.75 0 01.75.75v2.5a.75.75 0 01-1.5 0v-2.5A.75.75 0 0110 11zM10 16a.75.75 0 01.75.75v2.5a.75.75 0 01-1.5 0v-2.5A.75.75 0 0110 16z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
        </div>

        <div className="rounded-md border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-500/5 p-4 relative overflow-hidden">
          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-emerald-600/70 dark:text-emerald-500/70 uppercase tracking-widest">{t('products.active')}</p>
              <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{activeProducts}</p>
            </div>
            <div className="w-8 h-8 rounded bg-emerald-100 dark:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
        </div>

        <div className="rounded-md border border-violet-200 dark:border-violet-900/50 bg-violet-50/50 dark:bg-violet-500/5 p-4 relative overflow-hidden">
          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-violet-600/70 dark:text-violet-500/70 uppercase tracking-widest">{t('products.category')}</p>
              <p className="text-xl font-bold text-violet-600 dark:text-violet-400 mt-1">{categories.length}</p>
            </div>
            <div className="w-8 h-8 rounded bg-violet-100 dark:bg-violet-500/20 border border-violet-200 dark:border-violet-500/30 flex items-center justify-center text-violet-600 dark:text-violet-400">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                <path fillRule="evenodd" d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10zm0 5.25a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75a.75.75 0 01-.75-.75z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="flex-1 overflow-auto">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center mb-4">
                <svg className="animate-spin h-8 w-8 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{t('pos.loadingProducts')}</p>
            </div>
          </div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 pb-2">
          {products.map((product) => (
            <div
              key={product.id}
              className="group relative overflow-hidden rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-3 transition-colors hover:border-indigo-200 dark:hover:border-indigo-800"
            >
              <div className="flex items-start gap-3">
                {/* Product placeholder image */}
                <div className="shrink-0 h-10 w-10 overflow-hidden rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700">
                  <span className="text-lg font-bold text-slate-400 dark:text-slate-500">
                    {product.name.charAt(0).toUpperCase()}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[13px] font-bold text-slate-900 dark:text-white truncate">{product.name}</h3>
                    {/* Status indicator */}
                    <div title={product.isActive ? t('products.active') : t('products.inactive')} className={`shrink-0 w-2 h-2 mt-1.5 rounded-full ${product.isActive ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'} border border-white dark:border-slate-900 shadow-sm`} />
                  </div>

                  <div className="flex items-center gap-2 mt-0.5">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate w-full">
                      {product.category || t('products.category')}
                      {product.sku && ` • ${product.sku}`}
                    </p>
                  </div>

                  <div className="mt-2 text-[15px] font-bold text-indigo-700 dark:text-indigo-400">
                    {formatMoney(product.priceCents)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {!loading && products.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-50 dark:from-slate-800 dark:to-slate-900/50 flex items-center justify-center mb-4 ring-1 ring-slate-200/50 dark:ring-slate-700/50">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-slate-300 dark:text-slate-600">
                <path strokeLinecap="round" strokeLinejoin="round" d="m7.875 2.25 1.04.04a.75.75 0 0 1 .692.645l.417 2.917a.75.75 0 0 1-.379.723l-1.934 1.098a9.06 9.06 0 0 1 3.903 3.903l1.098-1.934a.75.75 0 0 1 .723-.379l2.917.417a.75.75 0 0 1 .645.692l.04 1.04M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z" />
              </svg>
            </div>
            <p className="text-base font-semibold text-slate-900 dark:text-white">{t('products.noProducts')}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 text-center max-w-xs">
              {search ? t('pos.searchProducts') : t('products.addProduct')}
            </p>
            {canManageCatalog && (
              <button
                onClick={() => setSearch('')}
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.25 7.25a.75.75 0 001.5 0V5.5a.75.75 0 00-1.5 0v1.75zm0 5.5a.75.75 0 001.5 0v-1.75a.75.75 0 00-1.5 0v1.75z" clipRule="evenodd" />
                </svg>
                {t('common.reset')}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};