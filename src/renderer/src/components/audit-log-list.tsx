import type { AuditLogEntry } from '@shared/domain';
import { useI18n } from '@renderer/i18n';

type AuditLogListProps = {
  logs: AuditLogEntry[];
};

export const AuditLogList = ({ logs }: AuditLogListProps) => {
  const { t } = useI18n();

  return (
    <section className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[13px] font-bold text-slate-900 dark:text-white uppercase tracking-wider">{t('audit.title')}</h2>
        <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
          {logs.length}
        </span>
      </div>

      <div className="max-h-72 space-y-1.5 overflow-auto pr-1">
        {logs.length === 0 ? (
          <div className="rounded-sm border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/20 px-3 py-4 text-center text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {t('audit.noActivity')}
          </div>
        ) : null}

        {logs.map((log) => (
          <div key={log.id} className="rounded-sm border border-slate-200 dark:border-slate-800/60 bg-white dark:bg-slate-800/30 px-3 py-2 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/80">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200">{log.action}</p>
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                {new Date(log.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {t('audit.entityInfo', { entity: log.entity, id: log.entityId ?? '-', userId: log.actorUserId })}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};