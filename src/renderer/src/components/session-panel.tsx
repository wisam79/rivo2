import { useState } from 'react';

import type { AuthSession, ShiftSummary } from '@shared/domain';

import { formatMoney } from '@renderer/lib/currency';
import { formatTime } from '@renderer/lib/currency';
import { useI18n } from '../i18n';

type SessionPanelProps = {
  session: AuthSession | null;
  onLogin: (pin: string) => Promise<void>;
  onLogout: () => Promise<void>;
  onOpenShift: (openingCashCents: number) => Promise<ShiftSummary>;
  onCloseShift: (closingCashCents: number) => Promise<ShiftSummary>;
};

export const SessionPanel = ({
  session,
  onLogin,
  onLogout,
  onOpenShift,
  onCloseShift
}: SessionPanelProps) => {
  const [pin, setPin] = useState('');
  const [openingCash, setOpeningCash] = useState('');
  const [closingCash, setClosingCash] = useState('');
  const [busy, setBusy] = useState(false);
  const MAX_SHIFT_CASH_CENTS = 100_000_000;

  const { t, isRTL } = useI18n();

  const toCents = (value: string): number => {
    const parsed = Number(value || '0');
    if (!Number.isFinite(parsed) || parsed < 0) {
      throw new Error(t('shift.cashMustBeValid'));
    }

    const cents = Math.round(parsed * 100);
    if (cents > MAX_SHIFT_CASH_CENTS) {
      throw new Error(t('shift.cashTooLarge'));
    }

    return cents;
  };

  if (!session) {
    return (
      <div className="mx-auto w-full max-w-sm">
        <div className="rounded-3xl bg-white dark:bg-slate-900 p-8 shadow-2xl shadow-slate-200/40 dark:shadow-none ring-1 ring-slate-100 dark:ring-white/5 relative overflow-hidden transition-all duration-300">
          {/* Top accent bar */}
          <div className="absolute top-0 left-0 w-full h-1.5 bg-indigo-600 dark:bg-indigo-500" />

          <div className="relative text-center mb-8">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-8 w-8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
            </div>
            <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">{t('auth.welcomeBack')}</h2>
            <p className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">{t('auth.enterPin')}</p>
          </div>

          <div className="relative space-y-5">
            <input
              type="password"
              inputMode="numeric"
              placeholder={t('auth.pinPlaceholder')}
              value={pin}
              onChange={(event) => setPin(event.target.value)}
              className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 px-5 py-4 text-center text-2xl font-black tracking-[0.5em] text-slate-900 dark:text-white outline-none transition-all placeholder:text-slate-300 dark:placeholder:text-slate-600 placeholder:tracking-[0.5em] focus:border-indigo-500 dark:focus:border-indigo-400 focus:bg-white dark:focus:bg-slate-800 focus:ring-4 focus:ring-indigo-500/10 dark:focus:ring-indigo-500/20"
            />
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await onLogin(pin);
                  setPin('');
                } finally {
                  setBusy(false);
                }
              }}
              className="w-full rounded-xl bg-indigo-600 px-4 py-3.5 text-[15px] font-bold text-white shadow-sm transition-all hover:bg-indigo-700 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60"
            >
              {busy ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {t('auth.authenticating')}
                </span>
              ) : t('common.signIn')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!session.activeShift) {
    return (
      <div className="mx-auto w-full max-w-sm">
        <div className="rounded-3xl bg-white dark:bg-slate-900 p-8 shadow-2xl shadow-slate-200/40 dark:shadow-none ring-1 ring-slate-100 dark:ring-white/5 relative overflow-hidden transition-all duration-300">
          {/* Top accent bar */}
          <div className="absolute top-0 left-0 w-full h-1.5 bg-emerald-600 dark:bg-emerald-500" />

          <div className="relative text-center mb-8">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold text-2xl">
              {session.cashier.name.charAt(0).toUpperCase()}
            </div>
            <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">{t('shift.openShift')}</h2>
            <p className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">
              {t('auth.welcomeBack')}, <span className="font-bold text-slate-900 dark:text-white">{session.cashier.name}</span>
            </p>
          </div>

          <div className="relative space-y-5">
            <div className="relative">
              <span className={`absolute ${isRTL ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 text-lg font-bold text-slate-400`}>
                {isRTL ? 'ر.س' : '$'}
              </span>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder={t('shift.openingCashPlaceholder')}
                value={openingCash}
                onChange={(event) => setOpeningCash(event.target.value)}
                className={`w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 py-4 ${isRTL ? 'pr-10 pl-5' : 'pl-10 pr-5'} text-xl font-bold text-slate-900 dark:text-white outline-none transition-all placeholder:text-slate-300 dark:placeholder:text-slate-600 placeholder:font-medium focus:border-emerald-500 dark:focus:border-emerald-400 focus:bg-white dark:focus:bg-slate-800 focus:ring-4 focus:ring-emerald-500/10 dark:focus:ring-emerald-500/20`}
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onLogout();
                  } finally {
                    setBusy(false);
                  }
                }}
                className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-6 py-4 text-[15px] font-bold text-slate-700 dark:text-slate-300 transition-all hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-slate-300 dark:hover:border-slate-600 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60"
              >
                {t('common.back')}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onOpenShift(toCents(openingCash));
                    setOpeningCash('');
                  } finally {
                    setBusy(false);
                  }
                }}
                className="flex-1 rounded-xl bg-emerald-600 px-4 py-3.5 text-[15px] font-bold text-white shadow-sm transition-all hover:bg-emerald-700 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60"
              >
                {busy ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {t('shift.starting')}
                  </span>
                ) : t('shift.startShift')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-lg shadow-slate-200/40 dark:shadow-none ring-1 ring-slate-100 dark:ring-white/5 transition-all duration-300">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center text-emerald-700 dark:text-emerald-400 font-bold text-sm shadow-sm">
          {session.cashier.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            {session.cashier.name}
            <span className="ml-2 text-xs font-medium text-slate-400 dark:text-slate-500 capitalize">({session.cashier.role.toLowerCase()})</span>
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {t('shift.shiftNumber')}{session.activeShift.id}
            </span>
            <span className="text-slate-300">•</span>
            <span>{t('shift.openedAt')} {formatTime(new Date(session.activeShift.openedAt))}</span>
          </p>
        </div>
        <div className="h-10 w-px bg-slate-200 dark:bg-slate-700"></div>
        <div className="px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t('shift.shiftSales')}</p>
          <p className="text-lg font-bold text-slate-900 dark:text-white">
            {formatMoney(session.activeShift.salesTotalCents)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <span className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400`}>
            {isRTL ? 'ر.س' : '$'}
          </span>
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder={t('shift.closingCashPlaceholder')}
            value={closingCash}
            onChange={(event) => setClosingCash(event.target.value)}
            className={`w-40 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 py-2.5 ${isRTL ? 'pr-7 pl-4' : 'pl-7 pr-4'} text-sm font-semibold text-slate-900 dark:text-white outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20`}
          />
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await onCloseShift(toCents(closingCash));
              setClosingCash('');
            } finally {
              setBusy(false);
            }
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-slate-800 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-black dark:hover:bg-slate-700 hover:shadow-md active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
          </svg>
          {busy ? t('shift.closing') : t('shift.closeShift')}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await onLogout();
            } finally {
              setBusy(false);
            }
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300 transition-all hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-slate-300 dark:hover:border-slate-600 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
            <path fillRule="evenodd" d="M3 4.25A2.25 2.25 0 015.25 2h5.5A2.25 2.25 0 0113 4.25v2a.75.75 0 01-1.5 0v-2a.75.75 0 00-.75-.75h-5.5a.75.75 0 00-.75.75v11.5c0 .414.336.75.75.75h5.5a.75.75 0 00.75-.75v-2a.75.75 0 011.5 0v2A2.25 2.25 0 0110.75 18h-5.5A2.25 2.25 0 013 15.75V4.25z" clipRule="evenodd" />
            <path fillRule="evenodd" d="M16.72 9.22a.75.75 0 011.06 1.06l-3 3a.75.75 0 01-1.06 0l-1.5-1.5a.75.75 0 111.06-1.06l.97.97 2.47-2.47zm-7.94.97a.75.75 0 010-1.06l3-3a.75.75 0 111.06 1.06L9.84 10l1.97 1.97a.75.75 0 11-1.06 1.06l-2-2z" clipRule="evenodd" />
          </svg>
          {t('common.logout')}
        </button>
      </div>
    </div>
  );
};