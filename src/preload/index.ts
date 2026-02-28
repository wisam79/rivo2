import electron from 'electron';

import { IPC_CHANNELS } from '@shared/channels';
import type { PreloadApi } from '@shared/preload-api';

const { contextBridge, ipcRenderer } = electron;

const api: PreloadApi = {
  auth: {
    login: (input) => ipcRenderer.invoke(IPC_CHANNELS.AUTH_LOGIN, input),
    logout: (cashierId) => ipcRenderer.invoke(IPC_CHANNELS.AUTH_LOGOUT, cashierId)
  },
  shift: {
    getActive: (cashierId) => ipcRenderer.invoke(IPC_CHANNELS.SHIFT_GET_ACTIVE, cashierId),
    open: (input) => ipcRenderer.invoke(IPC_CHANNELS.SHIFT_OPEN, input),
    close: (input) => ipcRenderer.invoke(IPC_CHANNELS.SHIFT_CLOSE, input)
  },
  pos: {
    getProducts: (search = '') => ipcRenderer.invoke(IPC_CHANNELS.POS_GET_PRODUCTS, search),
    createProduct: (input) => ipcRenderer.invoke(IPC_CHANNELS.POS_CREATE_PRODUCT, input),
    createSale: (input) => ipcRenderer.invoke(IPC_CHANNELS.POS_CREATE_SALE, input),
    getTodayInvoices: () => ipcRenderer.invoke(IPC_CHANNELS.INVOICE_GET_TODAY),
    getInvoiceReceipt: (invoiceId) => ipcRenderer.invoke(IPC_CHANNELS.INVOICE_GET_BY_ID, invoiceId),
    voidInvoice: (input) => ipcRenderer.invoke(IPC_CHANNELS.INVOICE_VOID, input),
    refundInvoice: (input) => ipcRenderer.invoke(IPC_CHANNELS.INVOICE_REFUND, input)
  },
  printer: {
    printReceipt: (payload) => ipcRenderer.invoke(IPC_CHANNELS.PRINTER_PRINT_RECEIPT, payload),
    testConnection: () => ipcRenderer.invoke(IPC_CHANNELS.PRINTER_TEST_CONNECTION),
    configure: (config) => ipcRenderer.invoke(IPC_CHANNELS.PRINTER_CONFIGURE, config)
  },
  report: {
    getDailySummary: () => ipcRenderer.invoke(IPC_CHANNELS.REPORT_GET_DAILY_SUMMARY),
    getRange: (input) => ipcRenderer.invoke(IPC_CHANNELS.REPORT_GET_RANGE, input)
  },
  audit: {
    getRecent: (limit = 20) => ipcRenderer.invoke(IPC_CHANNELS.AUDIT_GET_RECENT, limit)
  },
  user: {
    list: (actorUserId) => ipcRenderer.invoke(IPC_CHANNELS.USER_LIST, actorUserId),
    create: (input) => ipcRenderer.invoke(IPC_CHANNELS.USER_CREATE, input),
    setActive: (input) => ipcRenderer.invoke(IPC_CHANNELS.USER_SET_ACTIVE, input),
    resetPin: (input) => ipcRenderer.invoke(IPC_CHANNELS.USER_RESET_PIN, input)
  },
  backup: {
    create: (input) => ipcRenderer.invoke(IPC_CHANNELS.BACKUP_CREATE, input),
    restore: (input) => ipcRenderer.invoke(IPC_CHANNELS.BACKUP_RESTORE, input)
  },
  window: {
    minimize: () => ipcRenderer.invoke(IPC_CHANNELS.WINDOW_MINIMIZE),
    maximize: () => ipcRenderer.invoke(IPC_CHANNELS.WINDOW_MAXIMIZE),
    close: () => ipcRenderer.invoke(IPC_CHANNELS.WINDOW_CLOSE)
  }
};

contextBridge.exposeInMainWorld('rivo', api);
