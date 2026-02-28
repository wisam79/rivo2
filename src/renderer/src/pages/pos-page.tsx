import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import type { Product, ReceiptPayload } from '@shared/domain';
import { AddProductDialog } from '../components/add-product-dialog';
import { CartSummary } from '../components/cart-summary';
import { ProductCard } from '../components/product-card';
import { formatMoney } from '../lib/currency';
import { usePosStore } from '../stores/pos-store';
import { useI18n } from '../i18n';

const TAX_RATE = 0.15;

const normalizeError = (error: unknown): string =>
  error instanceof Error ? error.message : 'Unexpected error';

const printReceipt = async (payload: ReceiptPayload): Promise<void> => {
  if (!window.rivo) {
    throw new Error('Secure preload API is unavailable.');
  }
  await window.rivo.printer.printReceipt(payload);
};

export const PosPage = () => {
  const {
    products,
    cart,
    loading,
    session,
    loadProducts,
    refreshActiveShift,
    createProduct,
    addToCart,
    updateQty,
    removeFromCart,
    checkout
  } = usePosStore();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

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

  useEffect(() => {
    if (!session?.activeShift) {
      return;
    }
    void refreshActiveShift();
  }, [session?.activeShift?.id, refreshActiveShift]);

  const cartDetails = useMemo(() => {
    const lines = cart.map((line) => ({
      productId: line.product.id,
      name: line.product.name,
      qty: line.qty,
      unitPriceCents: line.product.priceCents,
      lineTotalCents: line.product.priceCents * line.qty
    }));
    const subtotalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);
    const discountCents = 0;
    const taxCents = Math.round((subtotalCents - discountCents) * TAX_RATE);
    const totalCents = subtotalCents - discountCents + taxCents;

    return { lines, subtotalCents, discountCents, taxCents, totalCents };
  }, [cart]);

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
  };

  const handleCheckout = async () => {
    if (checkoutLoading) {
      return;
    }

    setCheckoutLoading(true);
    try {
      const sale = await checkout();
      toast.success(`${t('pos.saleComplete')}: ${sale.invoiceNo} (${formatMoney(sale.totalCents)})`);

      try {
        await printReceipt({
          invoiceNo: sale.invoiceNo,
          createdAt: sale.createdAt,
          lines: sale.lines,
          subtotalCents: sale.subtotalCents,
          discountCents: sale.discountCents,
          taxCents: sale.taxCents,
          totalCents: sale.totalCents,
          paidCents: sale.paidCents
        });
      } catch (printError) {
        toast.error(`${t('pos.saleSavedButPrintFailed')}: ${normalizeError(printError)}`);
      }

      await refreshActiveShift();
    } catch (error) {
      toast.error(normalizeError(error));
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handleAddToCart = (product: Product) => {
    if (!session?.activeShift) {
      toast.error(t('pos.loginAndOpenShift'));
      return;
    }
    addToCart(product);
  };

  return (
    <div className="flex h-full">
      {/* Left: Product Catalog */}
      <div className="flex-1 flex flex-col min-w-0 bg-slate-50 dark:bg-slate-900">
        <header className="shrink-0 bg-white dark:bg-slate-900/50 p-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h1 className="text-[17px] font-bold text-slate-900 dark:text-white uppercase tracking-wider">{t('pos.title')}</h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{t('pos.subtitle')}</p>
          </div>
          <div className="flex items-center gap-2">
            {/* Search Input */}
            <div className="relative w-64 xl:w-80 transition-all">
              <div className={`pointer-events-none absolute inset-y-0 ${isRTL ? 'right-0' : 'left-0'} flex items-center ${isRTL ? 'pr-2' : 'pl-2'}`}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-3.5 w-3.5 text-slate-400">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                </svg>
              </div>
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  void loadProducts(event.target.value);
                }}
                placeholder={t('pos.searchProducts')}
                className={`w-full rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 py-2.5 ${isRTL ? 'pr-9 pl-3' : 'pl-9 pr-3'} text-[13px] font-bold text-slate-900 dark:text-white outline-none transition-all placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-800`}
              />
            </div>
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  void loadProducts('');
                }}
                className="rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-[12px] font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              >
                {t('common.reset')}
              </button>
            )}
            <AddProductDialog canOpen={canManageCatalog} onSubmit={handleCreateProduct} />
          </div>
        </header>

        {/* Categories Bar */}
        <div className="shrink-0 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 p-2 overflow-x-auto custom-scrollbar flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory(null)}
            className={`shrink-0 rounded px-4 py-2 text-[12px] font-bold tracking-wider uppercase transition-colors border ${selectedCategory === null
              ? 'bg-indigo-600 dark:bg-indigo-500 text-white border-transparent'
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
          >
            {t('common.all')}
          </button>
          {[...new Set(products.map(p => p.category).filter(Boolean))].map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`shrink-0 rounded px-4 py-2 text-[12px] font-bold tracking-wider uppercase transition-colors border ${selectedCategory === category
                ? 'bg-indigo-600 dark:bg-indigo-500 text-white border-transparent'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        <div className="flex-1 overflow-auto p-3 scrollbar-thin scrollbar-thumb-slate-200">
          {loading ? (
            <div className="rounded-md border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t('pos.loadingProducts')}
            </div>
          ) : null}

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {products
              .filter(p => !selectedCategory || p.category === selectedCategory)
              .map((product) => (
                <ProductCard key={product.id} product={product} onAdd={handleAddToCart} />
              ))}
          </div>

          {!loading && products.filter(p => !selectedCategory || p.category === selectedCategory).length === 0 && (
            <div className="rounded-md border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t('pos.noProducts')}
            </div>
          )}
        </div>
      </div>

      {/* Right: Cart */}
      <div className={`w-[320px] xl:w-[350px] shrink-0 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col transition-all duration-300 relative z-10`}>
        <CartSummary
          lines={cartDetails.lines}
          subtotalCents={cartDetails.subtotalCents}
          discountCents={cartDetails.discountCents}
          taxCents={cartDetails.taxCents}
          totalCents={cartDetails.totalCents}
          disabled={checkoutLoading}
          onInc={(productId) => {
            const line = cart.find((item) => item.product.id === productId);
            if (line) {
              updateQty(productId, line.qty + 1);
            }
          }}
          onDec={(productId) => {
            const line = cart.find((item) => item.product.id === productId);
            if (line) {
              updateQty(productId, line.qty - 1);
            }
          }}
          onRemove={removeFromCart}
          onCheckout={handleCheckout}
        />
      </div>
    </div>
  );
};