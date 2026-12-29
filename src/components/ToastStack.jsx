import { AnimatePresence, motion } from 'framer-motion';
import { BellRing, CheckCircle2, Info, X } from 'lucide-react';
import { useSalon } from '../context/SalonContext';

export default function ToastStack() {
  const { toasts, dismissToast } = useSalon();

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed bottom-5 right-5 z-[100] flex flex-col gap-3 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const isEmerald = toast.tone === 'emerald';
          const isNeutral = toast.tone === 'neutral';
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto rounded-xl bg-[#141210]/95 backdrop-blur-md text-[#FAF7F2] border border-[#C8A464]/35 shadow-2xl p-4 flex items-start gap-3"
            >
              <span
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  isEmerald
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : isNeutral
                      ? 'bg-white/10 text-[#CFC4B5]'
                      : 'bg-[#C8A464]/20 text-[#DFBE82]'
                }`}
              >
                {isEmerald ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : isNeutral ? (
                  <Info className="h-4 w-4" />
                ) : (
                  <BellRing className="h-4 w-4" />
                )}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold tracking-tight text-[#FAF7F2]">
                  {toast.title}
                </p>
                {toast.message && (
                  <p className="mt-0.5 text-xs text-[#CFC4B5] leading-relaxed">
                    {toast.message}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="text-[#8E8376] hover:text-[#FAF7F2] transition-colors p-1 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
