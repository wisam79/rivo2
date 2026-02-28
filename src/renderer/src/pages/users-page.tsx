import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { UsersPanel } from '../components/users-panel';
import { usePosStore } from '../stores/pos-store';
import { useI18n } from '../i18n';

const normalizeError = (error: unknown): string =>
  error instanceof Error ? error.message : 'Unexpected error';

export const UsersPage = () => {
  const {
    users,
    session,
    loadUsers,
    createUserAccount,
    setUserAccountActive,
    resetUserAccountPin
  } = usePosStore();

  const { t } = useI18n();

  useEffect(() => {
    if (session?.cashier.role === 'OWNER') {
      void loadUsers();
    }
  }, [session?.cashier.role, loadUsers]);

  if (session?.cashier.role !== 'OWNER') {
    return (
      <div className="flex flex-col h-full items-center justify-center">
        <div className="text-center">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-16 h-16 mx-auto text-slate-300 mb-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
          </svg>
          <h2 className="text-lg font-semibold text-slate-900 mb-1">{t('errors.unauthorized')}</h2>
          <p className="text-sm text-slate-500">{t('users.noUsers')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <header className="shrink-0 mb-5 border-b border-slate-100 dark:border-slate-800/50 pb-4">
        <div>
          <h1 className="text-[17px] font-bold text-slate-900 dark:text-white uppercase tracking-wider">{t('users.title')}</h1>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{t('users.subtitle')}</p>
        </div>
      </header>

      <div className="flex-1 overflow-auto pr-2 scrollbar-thin scrollbar-thumb-slate-200">
        <UsersPanel
          users={users}
          currentUserId={session.cashier.id}
          onCreate={async (input) => {
            try {
              await createUserAccount(input);
              toast.success(t('users.userCreated'));
            } catch (error) {
              toast.error(normalizeError(error));
              throw error;
            }
          }}
          onSetActive={async (userId, isActive) => {
            try {
              await setUserAccountActive(userId, isActive);
              toast.success(isActive ? t('users.active') : t('users.inactive'));
            } catch (error) {
              toast.error(normalizeError(error));
              throw error;
            }
          }}
          onResetPin={async (userId, newPin) => {
            try {
              await resetUserAccountPin(userId, newPin);
              toast.success(t('users.userUpdated'));
            } catch (error) {
              toast.error(normalizeError(error));
              throw error;
            }
          }}
        />
      </div>
    </div>
  );
};