import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function Toast({ notification, onClose }) {
  return (
    <AnimatePresence>
      {notification && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-24 right-5 z-50 max-w-sm w-full px-4 sm:px-0"
        >
          <div
            className={`flex items-start gap-3 rounded-2xl border p-4 shadow-2xl backdrop-blur-xl ${
              notification.type === 'error'
                ? 'border-rose-500/30 bg-rose-50/95 dark:bg-rose-950/90 text-rose-900 dark:text-rose-100'
                : 'border-lime-500/30 bg-white/95 dark:bg-zinc-900/95 text-zinc-900 dark:text-zinc-100'
            }`}
          >
            {notification.type === 'error' ? (
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-500 mt-0.5" />
            ) : (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-lime-500 mt-0.5" />
            )}
            <p className="text-sm font-medium flex-1 leading-relaxed">{notification.message}</p>
            <button
              onClick={onClose}
              aria-label="Close notification"
              className="rounded-lg p-1 opacity-70 hover:opacity-100 transition-opacity"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
