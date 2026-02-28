import { usePosStore } from '../stores/pos-store';
import { useSettingsStore, Theme, Currency } from '../stores/settings-store';
import { useI18n, type Language } from '../i18n';
import { formatMoney, formatDateTime } from '../lib/currency';

export const SettingsPage = () => {
  const { session } = usePosStore();
  const { theme, currency, setTheme, setCurrency } = useSettingsStore();
  const { t, language, setLanguage, isRTL } = useI18n();

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
  };

  return (
    <div className="flex flex-col h-full">
      <header className="shrink-0 mb-5">
        <div>
          <h1 className="text-[17px] font-bold text-slate-900 dark:text-white uppercase tracking-wider">{t('settings.title')}</h1>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{t('settings.subtitle')}</p>
        </div>
      </header>

      <div className="flex-1 overflow-auto pr-2 scrollbar-thin scrollbar-thumb-slate-200">
        <div className="space-y-4">
          {/* Language Section */}
          <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 p-5">
            <h2 className="text-[13px] font-bold text-slate-900 dark:text-white mb-3">{t('settings.language')}</h2>
            <div className="space-y-2">
              <div className="flex items-center justify-between py-1.5">
                <span className="text-[12px] text-slate-600 dark:text-slate-400">{t('settings.language')}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleLanguageChange('ar')}
                    className={`px-3 py-1.5 rounded text-[11px] font-bold transition-colors border ${language === 'ar'
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-indigo-600 dark:border-indigo-600'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                  >
                    {t('settings.arabic')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLanguageChange('en')}
                    className={`px-3 py-1.5 rounded text-[11px] font-bold transition-colors border ${language === 'en'
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-indigo-600 dark:border-indigo-600'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                  >
                    {t('settings.english')}
                  </button>
                </div>
              </div>

              {/* Theme Settings */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2.5 border-t border-slate-100 dark:border-slate-800 gap-3">
                <span className="text-[12px] text-slate-600 dark:text-slate-400">Theme</span>
                <div className="flex bg-slate-100 dark:bg-slate-800/50 p-0.5 rounded border border-slate-200 dark:border-slate-700 w-full sm:w-auto">
                  {(['light', 'dark', 'system'] as Theme[]).map((tOpt) => (
                    <button
                      key={tOpt}
                      onClick={() => setTheme(tOpt)}
                      className={`flex-1 sm:flex-none px-3 py-1.5 text-[11px] font-bold rounded capitalize transition-colors ${theme === tOpt
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm border border-slate-200/50 dark:border-slate-600/50'
                        : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 border border-transparent'
                        }`}
                    >
                      {tOpt === 'light' ? t('common.yes') : tOpt === 'dark' ? t('common.no') : 'System'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Currency Settings */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2.5 border-t border-slate-100 dark:border-slate-800 gap-3">
                <span className="text-[12px] text-slate-600 dark:text-slate-400">{t('settings.currency')}</span>
                <div className="flex flex-wrap bg-slate-100 dark:bg-slate-800/50 p-0.5 rounded border border-slate-200 dark:border-slate-700 w-full sm:w-auto">
                  {(['SAR', 'USD', 'EUR', 'AED', 'BHD', 'KWD', 'OMR', 'QAR', 'EGP', 'JOD'] as Currency[]).map((cOpt) => (
                    <button
                      key={cOpt}
                      onClick={() => setCurrency(cOpt)}
                      className={`flex-1 sm:flex-none px-3 py-1.5 text-[11px] font-bold rounded transition-colors ${currency === cOpt
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm border border-slate-200/50 dark:border-slate-600/50'
                        : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 border border-transparent'
                        }`}
                    >
                      {cOpt}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* Account Section */}
          <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 p-5">
            <h2 className="text-[13px] font-bold text-slate-900 dark:text-white mb-3">{t('users.title')}</h2>
            <div className="space-y-1">
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/50">
                <span className="text-[12px] text-slate-600 dark:text-slate-400">{t('common.name')}</span>
                <span className="text-[12px] font-bold text-slate-900 dark:text-white">{session?.cashier.name ?? 'N/A'}</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/50">
                <span className="text-[12px] text-slate-600 dark:text-slate-400">{t('users.role')}</span>
                <span className="text-[12px] font-bold text-slate-900 dark:text-white capitalize">
                  {session?.cashier.role === 'OWNER' ? t('users.owner') :
                    session?.cashier.role === 'MANAGER' ? t('users.manager') :
                      session?.cashier.role === 'CASHIER' ? t('users.cashier') :
                        String(session?.cashier.role).toLowerCase() ?? 'N/A'}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/50">
                <span className="text-[12px] text-slate-600 dark:text-slate-400">{t('common.status')}</span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-emerald-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {t('users.active')}
                </span>
              </div>
            </div>
          </div>

          {/* App Info */}
          <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 p-5">
            <h2 className="text-[13px] font-bold text-slate-900 dark:text-white mb-3">{t('app.title')}</h2>
            <div className="space-y-1">
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/50">
                <span className="text-[12px] text-slate-600 dark:text-slate-400">{t('app.version')}</span>
                <span className="text-[12px] font-bold text-slate-900 dark:text-white">0.1.0</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/50">
                <span className="text-[12px] text-slate-600 dark:text-slate-400">Platform</span>
                <span className="text-[12px] font-bold text-slate-900 dark:text-white">Electron Desktop</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/50">
                <span className="text-[12px] text-slate-600 dark:text-slate-400">Database</span>
                <span className="text-[12px] font-bold text-slate-900 dark:text-white">SQLite (Local)</span>
              </div>
            </div>
          </div>

          {/* Shift Info */}
          <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 p-5">
            <h2 className="text-[13px] font-bold text-slate-900 dark:text-white mb-3">{t('shift.openShift')}</h2>
            {session?.activeShift ? (
              <div className="space-y-1">
                <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/50">
                  <span className="text-[12px] text-slate-600 dark:text-slate-400">{t('shift.shiftNumber')}</span>
                  <span className="text-[12px] font-bold text-slate-900 dark:text-white">#{session.activeShift.id}</span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/50">
                  <span className="text-[12px] text-slate-600 dark:text-slate-400">{t('shift.openedAt')}</span>
                  <span className="text-[12px] font-bold text-slate-900 dark:text-white">{formatDateTime(new Date(session.activeShift.openedAt))}</span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/50">
                  <span className="text-[12px] text-slate-600 dark:text-slate-400">{t('shift.openingCash')}</span>
                  <span className="text-[12px] font-bold text-slate-900 dark:text-white">{formatMoney(session.activeShift.openingCashCents)}</span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/50">
                  <span className="text-[12px] text-slate-600 dark:text-slate-400">{t('shift.shiftSales')}</span>
                  <span className="text-[12px] font-bold text-slate-900 dark:text-white">{formatMoney(session.activeShift.salesTotalCents)}</span>
                </div>
              </div>
            ) : (
              <p className="text-[12px] text-slate-500">{t('shift.openShift')}</p>
            )}
          </div>

          {/* Keyboard Shortcuts */}
          <div className="bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 p-5">
            <h2 className="text-[13px] font-bold text-slate-900 dark:text-white mb-3">Keyboard Shortcuts</h2>
            <div className="space-y-1">
              <div className="flex items-center justify-between py-1.5">
                <span className="text-[12px] text-slate-600 dark:text-slate-400">{t('nav.dashboard')}</span>
                <span className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 rounded text-slate-600 dark:text-slate-400">Sidebar Click</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-[12px] text-slate-600 dark:text-slate-400">{t('pos.search')}</span>
                <span className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 rounded text-slate-600 dark:text-slate-400">Enter</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};