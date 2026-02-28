import electron from 'electron';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { closeDatabase, initDatabase } from './db/client';
import { registerIpcHandlers } from './ipc';

let mainWindow: InstanceType<typeof BrowserWindow> | null = null;
const __dirname = dirname(fileURLToPath(import.meta.url));
const { app, BrowserWindow, shell } = electron;

const createWindow = async (): Promise<void> => {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    autoHideMenuBar: true,
    frame: false,
    title: 'ريفو - نظام نقاط البيع',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url);
    return { action: 'deny' };
  });

  if (process.env.ELECTRON_RENDERER_URL) {
    await mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    await mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
  }
};

const bootstrap = async (): Promise<void> => {
  initDatabase();
  registerIpcHandlers();
  await createWindow();
};

app.whenReady().then(() => {
  void bootstrap().catch((error: unknown) => {
    // Fail fast on startup errors to avoid silent broken state.
    console.error('Failed to bootstrap app:', error);
    app.quit();
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      void createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  closeDatabase();
});
