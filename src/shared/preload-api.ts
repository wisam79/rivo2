import type {
  AuditLogEntry,
  AuthSession,
  BackupActionInput,
  BackupCreateResult,
  BackupRestoreResult,
  CloseShiftInput,
  CreateProductInput,
  CreateSaleInput,
  CreateUserInput,
  DateRangeReportInput,
  DateRangeReportResult,
  DailySalesSummary,
  InvoiceActionInput,
  InvoiceSummary,
  LoginInput,
  OpenShiftInput,
  Product,
  ReceiptPayload,
  SaleResult,
  ShiftSummary,
  UserAccount,
  UserActiveInput,
  UserResetPinInput
} from './domain';

export type PreloadApi = {
  auth: {
    login: (input: LoginInput) => Promise<AuthSession>;
    logout: (cashierId: number) => Promise<{ ok: true }>;
  };
  shift: {
    getActive: (cashierId: number) => Promise<ShiftSummary | null>;
    open: (input: OpenShiftInput) => Promise<ShiftSummary>;
    close: (input: CloseShiftInput) => Promise<ShiftSummary>;
  };
  pos: {
    getProducts: (search?: string) => Promise<Product[]>;
    createProduct: (input: CreateProductInput) => Promise<Product>;
    createSale: (input: CreateSaleInput) => Promise<SaleResult>;
    getTodayInvoices: () => Promise<InvoiceSummary[]>;
    getInvoiceReceipt: (invoiceId: number) => Promise<ReceiptPayload>;
    voidInvoice: (input: InvoiceActionInput) => Promise<InvoiceSummary>;
    refundInvoice: (input: InvoiceActionInput) => Promise<InvoiceSummary>;
  };
  printer: {
    printReceipt: (payload: ReceiptPayload) => Promise<{ queued: boolean }>;
    testConnection: () => Promise<{ success: boolean }>;
    configure: (config: {
      type?: string;
      interface?: 'usb' | 'network' | 'bluetooth';
      host?: string;
      port?: number;
      width?: number;
    }) => Promise<{ configured: boolean }>;
  };
  report: {
    getDailySummary: () => Promise<DailySalesSummary>;
    getRange: (input: DateRangeReportInput) => Promise<DateRangeReportResult>;
  };
  audit: {
    getRecent: (limit?: number) => Promise<AuditLogEntry[]>;
  };
  user: {
    list: (actorUserId: number) => Promise<UserAccount[]>;
    create: (input: CreateUserInput) => Promise<UserAccount>;
    setActive: (input: UserActiveInput) => Promise<UserAccount>;
    resetPin: (input: UserResetPinInput) => Promise<{ ok: true }>;
  };
  backup: {
    create: (input: BackupActionInput) => Promise<BackupCreateResult>;
    restore: (input: BackupActionInput) => Promise<BackupRestoreResult>;
  };
  window: {
    minimize: () => Promise<void>;
    maximize: () => Promise<void>;
    close: () => Promise<void>;
  };
};
