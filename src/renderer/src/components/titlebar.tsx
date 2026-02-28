import { useI18n } from '../i18n';

export const Titlebar = () => {
  const { isRTL, t } = useI18n();

  const handleMinimize = () => {
    window.rivo.window.minimize();
  };

  const handleMaximize = () => {
    window.rivo.window.maximize();
  };

  const handleClose = () => {
    window.rivo.window.close();
  };

  return (
    <header
      // Handle double click on the titlebar to maximize/restore
      onDoubleClick={handleMaximize}
      className="h-9 w-full shrink-0 flex items-center justify-between z-50 relative [-webkit-app-region:drag] text-slate-600 bg-slate-50 dark:bg-slate-950/80 border-b border-slate-200 dark:border-slate-800/50 select-none"
    >
      {/* Title */}
      <div className={`text-[12px] font-semibold tracking-wide flex-1 ${isRTL ? 'text-right pr-4' : 'text-left pl-4'} text-slate-700 dark:text-slate-300`}>
        ريفو - نظام نقاط البيع
      </div>

      {/* Buttons */}
      <div className="flex items-center h-full [-webkit-app-region:no-drag]">
        <button
          onClick={handleMinimize}
          className="h-8 w-11 flex items-center justify-center hover:bg-slate-200/60 dark:hover:bg-slate-800/60 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
          title="Minimize"
          aria-label="Minimize"
          tabIndex={-1}
        >
          <svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M11 5.09766V6.09766H0V5.09766H11Z" fill="currentColor" />
          </svg>
        </button>
        <button
          onClick={handleMaximize}
          className="h-8 w-11 flex items-center justify-center hover:bg-slate-200/60 dark:hover:bg-slate-800/60 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
          title="Maximize"
          aria-label="Maximize"
          tabIndex={-1}
        >
          <svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M11 0V11H0V0H11ZM10 1H1V10H10V1Z" fill="currentColor" />
          </svg>
        </button>
        <button
          onClick={handleClose}
          className="h-8 w-11 flex items-center justify-center hover:bg-rose-500 dark:hover:bg-rose-600 text-slate-500 dark:text-slate-400 hover:text-white transition-colors"
          title="Close"
          aria-label="Close"
          tabIndex={-1}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path fillRule="evenodd" clipRule="evenodd" d="M6 5.29289L10.6464 0.646447L11.3536 1.35355L6.70711 6L11.3536 10.6464L10.6464 11.3536L6 6.70711L1.35355 11.3536L0.646447 10.6464L5.29289 6L0.646447 1.35355L1.35355 0.646447L6 5.29289Z" fill="currentColor" />
          </svg>
        </button>
      </div>
    </header>
  );
};