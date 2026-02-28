import electron from 'electron';

import { IPC_CHANNELS } from '@shared/channels';
import type {
  BackupActionInput,
  CloseShiftInput,
  CreateProductInput,
  CreateSaleInput,
  CreateUserInput,
  DateRangeReportInput,
  InvoiceActionInput,
  LoginInput,
  OpenShiftInput,
  ReceiptPayload,
  UserActiveInput,
  UserResetPinInput
} from '@shared/domain';

import { loginByPin, logoutByUserId } from '../services/auth-service';
import { printerService } from '../services/printer-service';
import { createProduct, listProducts } from '../services/product-service';
import { listRecentAuditLogs } from '../services/audit-service';
import { getDailySalesSummary, getDateRangeReport } from '../services/report-service';
import {
  createSaleWithAudit,
  getInvoiceReceiptById,
  listTodayInvoices,
  refundInvoiceWithAudit,
  voidInvoiceWithAudit
} from '../services/sale-service';
import { closeShift, getActiveShiftByCashierId, openShift } from '../services/shift-service';
import { createUser, listUsers, resetUserPin, setUserActive } from '../services/user-service';
import { createDatabaseBackup, restoreDatabaseBackup } from '../services/backup-service';
import {
  auditLimitSchema,
  backupActionSchema,
  closeShiftSchema,
  createProductSchema,
  createSaleSchema,
  createUserSchema,
  invoiceByIdSchema,
  invoiceActionSchema,
  loginSchema,
  openShiftSchema,
  printReceiptSchema,
  productSearchSchema,
  reportRangeSchema,
  userActiveSchema,
  userResetPinSchema,
  shiftByCashierSchema
} from './validators';

const withIpcGuard = <T>(fn: () => Promise<T>): Promise<T> =>
  fn().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : 'Unexpected IPC error';
    throw new Error(message);
  });

export const registerIpcHandlers = (): void => {
  const { ipcMain } = electron;

  ipcMain.removeHandler(IPC_CHANNELS.AUTH_LOGIN);
  ipcMain.handle(IPC_CHANNELS.AUTH_LOGIN, (_, rawInput: LoginInput) =>
    withIpcGuard(async () => {
      const input = loginSchema.parse(rawInput);
      return loginByPin(input.pin);
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.AUTH_LOGOUT);
  ipcMain.handle(IPC_CHANNELS.AUTH_LOGOUT, (_, rawCashierId: number) =>
    withIpcGuard(async () => {
      const parsed = shiftByCashierSchema.parse({ cashierId: rawCashierId });
      await logoutByUserId(parsed.cashierId);
      return { ok: true } as const;
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.SHIFT_GET_ACTIVE);
  ipcMain.handle(IPC_CHANNELS.SHIFT_GET_ACTIVE, (_, rawCashierId: number) =>
    withIpcGuard(async () => {
      const parsed = shiftByCashierSchema.parse({ cashierId: rawCashierId });
      return getActiveShiftByCashierId(parsed.cashierId);
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.SHIFT_OPEN);
  ipcMain.handle(IPC_CHANNELS.SHIFT_OPEN, (_, rawInput: OpenShiftInput) =>
    withIpcGuard(async () => {
      const input = openShiftSchema.parse(rawInput);
      return openShift(input);
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.SHIFT_CLOSE);
  ipcMain.handle(IPC_CHANNELS.SHIFT_CLOSE, (_, rawInput: CloseShiftInput) =>
    withIpcGuard(async () => {
      const input = closeShiftSchema.parse(rawInput);
      return closeShift(input);
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.POS_GET_PRODUCTS);
  ipcMain.handle(IPC_CHANNELS.POS_GET_PRODUCTS, (_, rawSearch?: string) =>
    withIpcGuard(async () => {
      const search = productSearchSchema.parse(rawSearch);
      return listProducts(search);
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.POS_CREATE_PRODUCT);
  ipcMain.handle(IPC_CHANNELS.POS_CREATE_PRODUCT, (_, rawInput: CreateProductInput) =>
    withIpcGuard(async () => {
      const input = createProductSchema.parse(rawInput);
      return createProduct(input);
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.POS_CREATE_SALE);
  ipcMain.handle(IPC_CHANNELS.POS_CREATE_SALE, (_, rawInput: CreateSaleInput) =>
    withIpcGuard(async () => {
      const input = createSaleSchema.parse(rawInput);
      return createSaleWithAudit(input);
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.INVOICE_VOID);
  ipcMain.handle(IPC_CHANNELS.INVOICE_VOID, (_, rawInput: InvoiceActionInput) =>
    withIpcGuard(async () => {
      const input = invoiceActionSchema.parse(rawInput);
      return voidInvoiceWithAudit(input);
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.INVOICE_REFUND);
  ipcMain.handle(IPC_CHANNELS.INVOICE_REFUND, (_, rawInput: InvoiceActionInput) =>
    withIpcGuard(async () => {
      const input = invoiceActionSchema.parse(rawInput);
      return refundInvoiceWithAudit(input);
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.INVOICE_GET_TODAY);
  ipcMain.handle(IPC_CHANNELS.INVOICE_GET_TODAY, () =>
    withIpcGuard(async () => {
      return listTodayInvoices();
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.INVOICE_GET_BY_ID);
  ipcMain.handle(IPC_CHANNELS.INVOICE_GET_BY_ID, (_, rawInvoiceId: number) =>
    withIpcGuard(async () => {
      const parsed = invoiceByIdSchema.parse({ invoiceId: rawInvoiceId });
      return getInvoiceReceiptById(parsed.invoiceId);
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.PRINTER_PRINT_RECEIPT);
  ipcMain.handle(IPC_CHANNELS.PRINTER_PRINT_RECEIPT, (_, rawPayload: ReceiptPayload) =>
    withIpcGuard(async () => {
      const payload = printReceiptSchema.parse(rawPayload);
      await printerService.enqueueReceipt(payload);
      return { queued: true };
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.PRINTER_TEST_CONNECTION);
  ipcMain.handle(IPC_CHANNELS.PRINTER_TEST_CONNECTION, () =>
    withIpcGuard(async () => {
      const success = await printerService.testConnection();
      return { success };
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.PRINTER_CONFIGURE);
  ipcMain.handle(IPC_CHANNELS.PRINTER_CONFIGURE, (_, config: {
    type?: string;
    interface?: 'usb' | 'network' | 'bluetooth';
    host?: string;
    port?: number;
    width?: number;
  }) => withIpcGuard(async () => {
    printerService.configure(config);
    return { configured: true };
  }));

  ipcMain.removeHandler(IPC_CHANNELS.REPORT_GET_DAILY_SUMMARY);
  ipcMain.handle(IPC_CHANNELS.REPORT_GET_DAILY_SUMMARY, () =>
    withIpcGuard(async () => {
      return getDailySalesSummary();
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.REPORT_GET_RANGE);
  ipcMain.handle(IPC_CHANNELS.REPORT_GET_RANGE, (_, rawInput: DateRangeReportInput) =>
    withIpcGuard(async () => {
      const input = reportRangeSchema.parse(rawInput);
      return getDateRangeReport(input);
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.AUDIT_GET_RECENT);
  ipcMain.handle(IPC_CHANNELS.AUDIT_GET_RECENT, (_, rawLimit?: number) =>
    withIpcGuard(async () => {
      const limit = auditLimitSchema.parse(rawLimit);
      return listRecentAuditLogs(limit);
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.USER_LIST);
  ipcMain.handle(IPC_CHANNELS.USER_LIST, (_, rawActorUserId: number) =>
    withIpcGuard(async () => {
      const parsed = shiftByCashierSchema.parse({ cashierId: rawActorUserId });
      return listUsers(parsed.cashierId);
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.USER_CREATE);
  ipcMain.handle(IPC_CHANNELS.USER_CREATE, (_, rawInput: CreateUserInput) =>
    withIpcGuard(async () => {
      const input = createUserSchema.parse(rawInput);
      return createUser(input);
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.USER_SET_ACTIVE);
  ipcMain.handle(IPC_CHANNELS.USER_SET_ACTIVE, (_, rawInput: UserActiveInput) =>
    withIpcGuard(async () => {
      const input = userActiveSchema.parse(rawInput);
      return setUserActive(input);
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.USER_RESET_PIN);
  ipcMain.handle(IPC_CHANNELS.USER_RESET_PIN, (_, rawInput: UserResetPinInput) =>
    withIpcGuard(async () => {
      const input = userResetPinSchema.parse(rawInput);
      await resetUserPin(input);
      return { ok: true } as const;
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.BACKUP_CREATE);
  ipcMain.handle(IPC_CHANNELS.BACKUP_CREATE, (_, rawInput: BackupActionInput) =>
    withIpcGuard(async () => {
      const input = backupActionSchema.parse(rawInput);
      return createDatabaseBackup(input);
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.BACKUP_RESTORE);
  ipcMain.handle(IPC_CHANNELS.BACKUP_RESTORE, (_, rawInput: BackupActionInput) =>
    withIpcGuard(async () => {
      const input = backupActionSchema.parse(rawInput);
      return restoreDatabaseBackup(input);
    })
  );

  ipcMain.removeHandler(IPC_CHANNELS.WINDOW_MINIMIZE);
  ipcMain.handle(IPC_CHANNELS.WINDOW_MINIMIZE, (event) => {
    const win = electron.BrowserWindow.fromWebContents(event.sender);
    if (win) {
      win.minimize();
    }
  });

  ipcMain.removeHandler(IPC_CHANNELS.WINDOW_MAXIMIZE);
  ipcMain.handle(IPC_CHANNELS.WINDOW_MAXIMIZE, (event) => {
    const win = electron.BrowserWindow.fromWebContents(event.sender);
    if (win) {
      if (win.isMaximized()) {
        win.unmaximize();
      } else {
        win.maximize();
      }
    }
  });

  ipcMain.removeHandler(IPC_CHANNELS.WINDOW_CLOSE);
  ipcMain.handle(IPC_CHANNELS.WINDOW_CLOSE, (event) => {
    const win = electron.BrowserWindow.fromWebContents(event.sender);
    if (win) {
      win.close();
    }
  });
};
