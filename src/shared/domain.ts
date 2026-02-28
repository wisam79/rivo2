export type UserRole = 'OWNER' | 'MANAGER' | 'CASHIER';
export type InvoiceStatus = 'PAID' | 'VOID' | 'REFUNDED';

export type CashierUser = {
  id: number;
  name: string;
  role: UserRole;
  isActive: boolean;
};

export type UserAccount = {
  id: number;
  name: string;
  role: UserRole;
  isActive: boolean;
  createdAt: number;
};

export type ShiftSummary = {
  id: number;
  cashierId: number;
  openedAt: number;
  closedAt: number | null;
  openingCashCents: number;
  closingCashCents: number | null;
  salesTotalCents: number;
  varianceCents: number | null;
};

export type AuthSession = {
  cashier: CashierUser;
  activeShift: ShiftSummary | null;
};

export type LoginInput = {
  pin: string;
};

export type CreateUserInput = {
  actorUserId: number;
  name: string;
  role: UserRole;
  pin: string;
};

export type UserActiveInput = {
  actorUserId: number;
  userId: number;
  isActive: boolean;
};

export type UserResetPinInput = {
  actorUserId: number;
  userId: number;
  newPin: string;
};

export type BackupActionInput = {
  actorUserId: number;
};

export type BackupCreateResult = {
  filePath: string;
  fileName: string;
  sizeBytes: number;
  createdAt: number;
};

export type BackupRestoreResult = {
  filePath: string;
  fileName: string;
  restoredAt: number;
};

export type OpenShiftInput = {
  cashierId: number;
  openingCashCents: number;
};

export type CloseShiftInput = {
  shiftId: number;
  closingCashCents: number;
};

export type Product = {
  id: number;
  name: string;
  sku: string | null;
  category: string;
  priceCents: number;
  stockQty: number;
  lowStockThreshold: number;
  isActive: boolean;
};

export type Customer = {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  totalSpentCents: number;
  isActive: boolean;
  createdAt: number;
};

export type PaymentMethod = 'cash' | 'card' | 'mobile';

export type AppSettings = {
  taxRate: number;
  receiptHeader: string;
  receiptFooter: string;
  storeName: string;
  storePhone: string;
  storeAddress: string;
};

export type CreateProductInput = {
  actorUserId: number;
  name: string;
  sku?: string | null;
  category?: string;
  priceCents: number;
  stockQty?: number;
  lowStockThreshold?: number;
};

export type UpdateProductInput = {
  actorUserId: number;
  productId: number;
  name?: string;
  sku?: string | null;
  category?: string;
  priceCents?: number;
  stockQty?: number;
  lowStockThreshold?: number;
  isActive?: boolean;
};

export type CreateCustomerInput = {
  actorUserId: number;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  notes?: string;
};

export type UpdateCustomerInput = {
  actorUserId: number;
  customerId: number;
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  notes?: string;
  isActive?: boolean;
};

export type GetAppSettingsInput = {
  actorUserId: number;
};

export type UpdateAppSettingsInput = {
  actorUserId: number;
  taxRate?: number;
  receiptHeader?: string;
  receiptFooter?: string;
  storeName?: string;
  storePhone?: string;
  storeAddress?: string;
};

export type SaleItemInput = {
  productId: number;
  qty: number;
};

export type CreateSaleInput = {
  cashierId: number;
  shiftId: number;
  items: SaleItemInput[];
  customerId?: number | null;
  discountCents?: number;
  taxRate?: number;
  paymentMethod?: PaymentMethod;
};

export type SaleLineResult = {
  productId: number;
  name: string;
  qty: number;
  unitPriceCents: number;
  lineTotalCents: number;
};

export type SaleResult = {
  invoiceId: number;
  invoiceNo: string;
  subtotalCents: number;
  discountCents: number;
  taxCents: number;
  totalCents: number;
  paidCents: number;
  createdAt: number;
  lines: SaleLineResult[];
};

export type InvoiceSummary = {
  id: number;
  invoiceNo: string;
  totalCents: number;
  status: InvoiceStatus;
  createdAt: number;
};

export type InvoiceActionInput = {
  actorUserId: number;
  invoiceId: number;
  reason: string;
};

export type DailySalesSummary = {
  invoicesCount: number;
  grossSalesCents: number;
  discountTotalCents: number;
  taxTotalCents: number;
  netSalesCents: number;
};

export type DateRangeReportInput = {
  fromDate: string; // YYYY-MM-DD
  toDate: string; // YYYY-MM-DD
  status: InvoiceStatus | 'ALL';
};

export type DateRangeReportSummary = {
  invoicesCount: number;
  paidCount: number;
  voidCount: number;
  refundedCount: number;
  grossSalesCents: number;
  discountTotalCents: number;
  taxTotalCents: number;
  netSalesCents: number;
};

export type DateRangeReportRow = {
  invoiceId: number;
  invoiceNo: string;
  status: InvoiceStatus;
  totalCents: number;
  createdAt: number;
  cashierName: string;
};

export type DateRangeReportResult = {
  summary: DateRangeReportSummary;
  rows: DateRangeReportRow[];
};

export type AuditLogEntry = {
  id: number;
  actorUserId: number;
  action: string;
  entity: string;
  entityId: number | null;
  detailsJson: string;
  createdAt: number;
};

export type ReceiptPayload = {
  invoiceNo: string;
  createdAt: number;
  lines: Array<{
    name: string;
    qty: number;
    unitPriceCents: number;
    lineTotalCents: number;
  }>;
  subtotalCents: number;
  discountCents: number;
  taxCents: number;
  totalCents: number;
  paidCents: number;
  storeName?: string;
  storeAddress?: string;
  storePhone?: string;
  receiptHeader?: string;
  receiptFooter?: string;
};