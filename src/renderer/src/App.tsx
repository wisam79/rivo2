import { useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';

import { Titlebar } from './components/titlebar';
import { Sidebar } from './components/sidebar';
import { SessionPanel } from './components/session-panel';
import {
  DashboardPage,
  PosPage,
  ProductsPage,
  InvoicesPage,
  ReportsPage,
  UsersPage,
  BackupPage,
  AuditPage,
  SettingsPage
} from './pages';
import { usePosStore } from './stores/pos-store';
import { useSettingsStore } from './store/settings-store';
import { useI18n } from './i18n';

const normalizeError = (error: unknown): string =>
  error instanceof Error ? error.message : 'Unexpected error';

const AppContent = () => {
  const {
    session,
    login,
    logout,
    openShift,
    closeShift,
    loadDashboard,
    loadUsers
  } = usePosStore();

  const { theme } = useSettingsStore();
  const { t, isRTL } = useI18n();

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  useEffect(() => {
    if (!session) {
      return;
    }
    void Promise.all([loadDashboard(), loadUsers()]);
  }, [session?.cashier.id, loadDashboard, loadUsers]);

  // Login screen - no sidebar
  if (!session?.activeShift) {
    return (
      <main className="flex flex-col h-screen w-screen overflow-hidden bg-slate-50 dark:bg-slate-950 relative transition-colors duration-300" dir={isRTL ? 'rtl' : 'ltr'}>
        <Titlebar />

        <div className="flex-1 flex items-center justify-center relative z-10 p-4">
          <SessionPanel
            session={session}
            onLogin={async (pin) => {
              try {
                await login(pin);
                toast.success(t('auth.loginSuccess'));
              } catch (error) {
                toast.error(normalizeError(error));
                throw error;
              }
            }}
            onLogout={async () => {
              try {
                await logout();
                toast.success(t('auth.logoutSuccess'));
              } catch (error) {
                toast.error(normalizeError(error));
                throw error;
              }
            }}
            onOpenShift={async (openingCashCents) => {
              try {
                const shift = await openShift(openingCashCents);
                toast.success(`${t('shift.shiftOpened')} #${shift.id}`);
                return shift;
              } catch (error) {
                toast.error(normalizeError(error));
                throw error;
              }
            }}
            onCloseShift={async (closingCashCents) => {
              try {
                const closed = await closeShift(closingCashCents);
                toast.success(`${t('shift.shiftClosed')} ${t('shift.varianceCalculated')}`);
                return closed;
              } catch (error) {
                toast.error(normalizeError(error));
                throw error;
              }
            }}
          />
        </div>
      </main>
    );
  }

  // Main app with sidebar
  return (
    <main className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-slate-950 flex-col relative transition-colors duration-300" dir={isRTL ? 'rtl' : 'ltr'}>
      <Titlebar />

      <div className="flex-1 flex w-full min-h-0 overflow-hidden relative">
        <Sidebar
          session={session}
          onLogout={async () => {
            try {
              await logout();
              toast.success(t('auth.logoutSuccess'));
            } catch (error) {
              toast.error(normalizeError(error));
            }
          }}
        />

        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Main content area */}
          <div className="flex-1 overflow-hidden">
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/pos" element={<PosPage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/invoices" element={<InvoicesPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="/backup" element={<BackupPage />} />
              <Route path="/audit" element={<AuditPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </div>
      </div>
    </main>
  );
};

export const App = () => {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
};