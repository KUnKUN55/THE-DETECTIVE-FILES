import React from 'react';
import { AlertTriangle, Info, Sparkles, X } from 'lucide-react';
import { useGameStore } from '../stores/useGameStore';

export const ToastHost: React.FC = () => {
  const { toasts, dismissToast } = useGameStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => {
        const toneCls =
          t.tone === 'contradiction'
            ? 'bg-burgundy-900/95 border-rose-400/70 text-parchment-50'
            : t.tone === 'discovery'
              ? 'bg-charcoal-900/95 border-brass-400 text-parchment-50'
              : 'bg-charcoal-900/95 border-charcoal-600 text-parchment-100';

        return (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-xl border p-3.5 shadow-dossier backdrop-blur flex items-start gap-3 ${toneCls}`}
          >
            {t.tone === 'contradiction' ? (
              <AlertTriangle className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
            ) : t.tone === 'discovery' ? (
              <Sparkles className="w-5 h-5 text-brass-400 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-5 h-5 text-sky-300 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold">{t.title}</div>
              {t.description && (
                <div className="text-[11px] opacity-85 mt-0.5 leading-snug">{t.description}</div>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="opacity-65 hover:opacity-100"
              aria-label="ปิดการแจ้งเตือน"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
