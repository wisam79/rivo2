import { type FormEvent, useState } from 'react';

import type { UserAccount } from '@shared/domain';
import { useI18n } from '@renderer/i18n';

type UsersPanelProps = {
  users: UserAccount[];
  currentUserId: number;
  onCreate: (input: { name: string; role: UserAccount['role']; pin: string }) => Promise<void>;
  onSetActive: (userId: number, isActive: boolean) => Promise<void>;
  onResetPin: (userId: number, newPin: string) => Promise<void>;
};

export const UsersPanel = ({
  users,
  currentUserId,
  onCreate,
  onSetActive,
  onResetPin
}: UsersPanelProps) => {
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserAccount['role']>('CASHIER');
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const { t } = useI18n();

  const submitCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    try {
      await onCreate({ name: name.trim(), role, pin: pin.trim() });
      setName('');
      setRole('CASHIER');
      setPin('');
    } finally {
      setBusy(false);
    }
  };

  const getRoleLabel = (r: string) => {
    switch (r) {
      case 'CASHIER': return t('users.cashier');
      case 'MANAGER': return t('users.manager');
      case 'OWNER': return t('users.owner');
      default: return r;
    }
  };

  return (
    <section className="rounded-md bg-white dark:bg-slate-900 p-5 border border-slate-200 dark:border-slate-800 relative transition-all duration-300">
      <div className="mb-5 border-b border-slate-100 dark:border-slate-800/50 pb-4">
        <h2 className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">{t('users.title')}</h2>
        <p className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">{t('users.subtitle')}</p>
      </div>

      <form className="mb-6 grid gap-4 md:grid-cols-4 rounded-md bg-slate-50 dark:bg-slate-800/30 p-4 border border-slate-200 dark:border-slate-800" onSubmit={(event) => void submitCreate(event)}>
        <input
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={t('users.namePlaceholder')}
          className="w-full rounded-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-[13px] font-semibold text-slate-900 dark:text-white outline-none transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
        />
        <select
          value={role}
          onChange={(event) => setRole(event.target.value as UserAccount['role'])}
          className="w-full rounded-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-[13px] font-semibold text-slate-900 dark:text-white outline-none transition-colors focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
        >
          <option value="CASHIER">{t('users.cashier')}</option>
          <option value="MANAGER">{t('users.manager')}</option>
          <option value="OWNER">{t('users.owner')}</option>
        </select>
        <input
          required
          value={pin}
          onChange={(event) => setPin(event.target.value)}
          placeholder={t('users.pinPlaceholder')}
          className="w-full rounded-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-[13px] font-semibold text-slate-900 dark:text-white outline-none transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
        />
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded bg-slate-900 dark:bg-indigo-600 px-4 py-2 text-[13px] font-bold text-white transition-colors hover:bg-black dark:hover:bg-indigo-700 active:bg-slate-800 disabled:pointer-events-none disabled:opacity-50"
        >
          {busy ? t('common.loading') : t('users.addMember')}
        </button>
      </form>

      <div className="max-h-80 space-y-2 overflow-auto pr-2 scrollbar-thin scrollbar-thumb-slate-200">
        {users.length === 0 ? (
          <div className="flex h-32 flex-col items-center justify-center rounded-md border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/20 text-center text-slate-500 dark:text-slate-400">
            <p className="text-[13px] font-semibold">{t('users.noMembers')}</p>
          </div>
        ) : null}

        {users.map((user) => (
          <div key={user.id} className="flex items-center justify-between gap-4 rounded-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/30 p-3 transition-colors hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/80">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-indigo-50 dark:bg-indigo-500/20 text-[15px] font-bold text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-500/30">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-[13px] font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  {user.name}
                  {user.id === currentUserId && (
                    <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">{t('users.you')}</span>
                  )}
                </p>
                <div className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-indigo-600/70 dark:text-indigo-400">{getRoleLabel(user.role)}</span>
                  <span>•</span>
                  <span>{t('users.joined')} {new Date(user.createdAt).toLocaleDateString([], { month: 'short', year: 'numeric' })}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span
                className={`flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wider ${user.isActive ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20' : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20'
                  }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${user.isActive ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                {user.isActive ? t('users.active') : t('users.inactive')}
              </span>

              <div className="flex gap-2 border-l border-slate-200 dark:border-slate-800/50 pl-4">
                <button
                  type="button"
                  onClick={() => {
                    const newPin = window.prompt(t('users.enterNewPin'), '');
                    if (newPin) {
                      void onResetPin(user.id, newPin.trim());
                    }
                  }}
                  className="rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300 transition-colors hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  {t('users.resetPin')}
                </button>
                <button
                  type="button"
                  disabled={user.id === currentUserId}
                  onClick={() => void onSetActive(user.id, !user.isActive)}
                  className={`rounded border px-3 py-1.5 text-[11px] font-bold transition-colors disabled:pointer-events-none disabled:opacity-50 ${user.isActive
                    ? 'bg-white dark:bg-slate-800 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-900/40'
                    : 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/40'
                    }`}
                >
                  {user.isActive ? t('users.deactivate') : t('users.activate')}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};