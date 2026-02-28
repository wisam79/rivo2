import { create } from 'zustand';

import type {
  AuditLogEntry,
  AuthSession,
  BackupCreateResult,
  BackupRestoreResult,
  DateRangeReportInput,
  DateRangeReportResult,
  DailySalesSummary,
  InvoiceSummary,
  Product,
  ReceiptPayload,
  SaleResult,
  ShiftSummary,
  UserAccount
} from '@shared/domain';

type CartLine = {
  product: Product;
  qty: number;
};

type PosState = {
  products: Product[];
  users: UserAccount[];
  invoices: InvoiceSummary[];
  audits: AuditLogEntry[];
  summary: DailySalesSummary | null;
  rangeReport: DateRangeReportResult | null;
  cart: CartLine[];
  loading: boolean;
  session: AuthSession | null;
  loadProducts: (search?: string) => Promise<void>;
  createProduct: (input: {
    name: string;
    sku?: string | null;
    category?: string;
    priceCents: number;
  }) => Promise<Product>;
  login: (pin: string) => Promise<void>;
  logout: () => Promise<void>;
  openShift: (openingCashCents: number) => Promise<ShiftSummary>;
  closeShift: (closingCashCents: number) => Promise<ShiftSummary>;
  refreshActiveShift: () => Promise<void>;
  loadDashboard: () => Promise<void>;
  loadRangeReport: (input: DateRangeReportInput) => Promise<void>;
  loadUsers: () => Promise<void>;
  createUserAccount: (input: { name: string; role: UserAccount['role']; pin: string }) => Promise<void>;
  setUserAccountActive: (userId: number, isActive: boolean) => Promise<void>;
  resetUserAccountPin: (userId: number, newPin: string) => Promise<void>;
  createBackup: () => Promise<BackupCreateResult>;
  restoreBackup: () => Promise<BackupRestoreResult>;
  voidInvoice: (invoiceId: number, reason: string) => Promise<InvoiceSummary>;
  refundInvoice: (invoiceId: number, reason: string) => Promise<InvoiceSummary>;
  getInvoiceReceipt: (invoiceId: number) => Promise<ReceiptPayload>;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: number) => void;
  updateQty: (productId: number, qty: number) => void;
  clearCart: () => void;
  checkout: () => Promise<SaleResult>;
  loadTodayInvoices: () => Promise<void>;
};

const ensureApi = () => {
  if (!window.rivo) {
    throw new Error('Secure preload API is unavailable.');
  }
  return window.rivo;
};

export const usePosStore = create<PosState>((set, get) => ({
  products: [],
  users: [],
  invoices: [],
  audits: [],
  summary: null,
  rangeReport: null,
  cart: [],
  loading: false,
  session: null,
  loadProducts: async (search = '') => {
    set({ loading: true });
    try {
      const api = ensureApi();
      const products = await api.pos.getProducts(search);
      set({ products, loading: false });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },
  createProduct: async (input) => {
    const api = ensureApi();
    const session = get().session;

    if (!session) {
      throw new Error('Login required.');
    }

    const product = await api.pos.createProduct({
      ...input,
      actorUserId: session.cashier.id
    });

    set((state) => ({
      products: [product, ...state.products]
    }));

    await get().loadDashboard();
    return product;
  },
  login: async (pin) => {
    const api = ensureApi();
    const session = await api.auth.login({ pin });
    set({ session });
    await Promise.all([get().loadDashboard(), get().loadUsers()]);
  },
  logout: async () => {
    const api = ensureApi();
    const session = get().session;
    if (session) {
      await api.auth.logout(session.cashier.id);
    }
    set({ session: null, cart: [], audits: [], summary: null, users: [], rangeReport: null });
  },
  openShift: async (openingCashCents) => {
    const api = ensureApi();
    const session = get().session;
    if (!session) {
      throw new Error('You must login first.');
    }
    const shift = await api.shift.open({
      cashierId: session.cashier.id,
      openingCashCents
    });
    set({
      session: {
        ...session,
        activeShift: shift
      }
    });
    await get().loadDashboard();
    return shift;
  },
  closeShift: async (closingCashCents) => {
    const api = ensureApi();
    const session = get().session;
    if (!session?.activeShift) {
      throw new Error('No active shift to close.');
    }

    const closed = await api.shift.close({
      shiftId: session.activeShift.id,
      closingCashCents
    });

    set({
      session: {
        ...session,
        activeShift: null
      },
      cart: []
    });

    await get().loadDashboard();
    return closed;
  },
  refreshActiveShift: async () => {
    const api = ensureApi();
    const session = get().session;
    if (!session) {
      return;
    }
    const activeShift = await api.shift.getActive(session.cashier.id);
    set({
      session: {
        ...session,
        activeShift
      }
    });
  },
  loadDashboard: async () => {
    const api = ensureApi();
    const [summary, audits] = await Promise.all([
      api.report.getDailySummary(),
      api.audit.getRecent(25)
    ]);
    set({ summary, audits });
  },
  loadRangeReport: async (input) => {
    const api = ensureApi();
    const rangeReport = await api.report.getRange(input);
    set({ rangeReport });
  },
  loadUsers: async () => {
    const api = ensureApi();
    const session = get().session;
    if (!session || session.cashier.role !== 'OWNER') {
      set({ users: [] });
      return;
    }
    const users = await api.user.list(session.cashier.id);
    set({ users });
  },
  createUserAccount: async (input) => {
    const api = ensureApi();
    const session = get().session;
    if (!session || session.cashier.role !== 'OWNER') {
      throw new Error('Only OWNER can create users.');
    }

    await api.user.create({
      actorUserId: session.cashier.id,
      name: input.name,
      role: input.role,
      pin: input.pin
    });

    await Promise.all([get().loadUsers(), get().loadDashboard()]);
  },
  setUserAccountActive: async (userId, isActive) => {
    const api = ensureApi();
    const session = get().session;
    if (!session || session.cashier.role !== 'OWNER') {
      throw new Error('Only OWNER can update users.');
    }

    await api.user.setActive({
      actorUserId: session.cashier.id,
      userId,
      isActive
    });

    await Promise.all([get().loadUsers(), get().loadDashboard()]);
  },
  resetUserAccountPin: async (userId, newPin) => {
    const api = ensureApi();
    const session = get().session;
    if (!session || session.cashier.role !== 'OWNER') {
      throw new Error('Only OWNER can reset PIN.');
    }

    await api.user.resetPin({
      actorUserId: session.cashier.id,
      userId,
      newPin
    });

    await get().loadDashboard();
  },
  createBackup: async () => {
    const api = ensureApi();
    const session = get().session;
    if (!session || session.cashier.role !== 'OWNER') {
      throw new Error('Only OWNER can create backup.');
    }

    const result = await api.backup.create({
      actorUserId: session.cashier.id
    });

    await get().loadDashboard();
    return result;
  },
  restoreBackup: async () => {
    const api = ensureApi();
    const session = get().session;
    if (!session || session.cashier.role !== 'OWNER') {
      throw new Error('Only OWNER can restore backup.');
    }

    const result = await api.backup.restore({
      actorUserId: session.cashier.id
    });

    set({
      session: null,
      cart: [],
      users: [],
      audits: [],
      summary: null,
      rangeReport: null
    });

    await Promise.all([get().loadProducts(''), get().loadTodayInvoices()]);
    return result;
  },
  voidInvoice: async (invoiceId, reason) => {
    const api = ensureApi();
    const session = get().session;
    if (!session) {
      throw new Error('Login required.');
    }

    const updated = await api.pos.voidInvoice({
      actorUserId: session.cashier.id,
      invoiceId,
      reason
    });

    await Promise.all([get().loadTodayInvoices(), get().loadDashboard(), get().refreshActiveShift()]);
    return updated;
  },
  refundInvoice: async (invoiceId, reason) => {
    const api = ensureApi();
    const session = get().session;
    if (!session) {
      throw new Error('Login required.');
    }

    const updated = await api.pos.refundInvoice({
      actorUserId: session.cashier.id,
      invoiceId,
      reason
    });

    await Promise.all([get().loadTodayInvoices(), get().loadDashboard(), get().refreshActiveShift()]);
    return updated;
  },
  getInvoiceReceipt: async (invoiceId) => {
    const api = ensureApi();
    return api.pos.getInvoiceReceipt(invoiceId);
  },
  addToCart: (product) => {
    set((state) => {
      const existing = state.cart.find((line) => line.product.id === product.id);
      if (!existing) {
        return { cart: [...state.cart, { product, qty: 1 }] };
      }
      return {
        cart: state.cart.map((line) =>
          line.product.id === product.id ? { ...line, qty: line.qty + 1 } : line
        )
      };
    });
  },
  removeFromCart: (productId) => {
    set((state) => ({
      cart: state.cart.filter((line) => line.product.id !== productId)
    }));
  },
  updateQty: (productId, qty) => {
    if (qty <= 0) {
      get().removeFromCart(productId);
      return;
    }
    set((state) => ({
      cart: state.cart.map((line) =>
        line.product.id === productId ? { ...line, qty } : line
      )
    }));
  },
  clearCart: () => set({ cart: [] }),
  checkout: async () => {
    const api = ensureApi();
    const cart = get().cart;
    const session = get().session;

    if (!session?.activeShift) {
      throw new Error('Open a shift before checkout.');
    }

    if (cart.length === 0) {
      throw new Error('Cart is empty.');
    }

    const sale = await api.pos.createSale({
      cashierId: session.cashier.id,
      shiftId: session.activeShift.id,
      items: cart.map((line) => ({
        productId: line.product.id,
        qty: line.qty
      })),
      discountCents: 0,
      taxRate: 0.15,
      paymentMethod: 'cash'
    });

    set({ cart: [] });
    await Promise.all([get().loadTodayInvoices(), get().loadDashboard()]);
    return sale;
  },
  loadTodayInvoices: async () => {
    const api = ensureApi();
    const invoices = await api.pos.getTodayInvoices();
    set({ invoices });
  }
}));
