import { AnimatePresence, motion } from 'framer-motion';
import { X, Play, Trash2, ListOrdered } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export default function QueueDrawer({ open, onClose }) {
  const { queue, currentIndex, playFromQueue, removeFromQueue } = usePlayer();

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 260 }}
            className="relative z-10 flex h-full w-80 max-w-[90vw] flex-col border-l border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0e0e12] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <div className="flex items-center gap-2">
                <ListOrdered className="h-5 w-5 text-violet-600 dark:text-lime-400" />
                <h2 className="text-base font-extrabold text-zinc-900 dark:text-white">
                  Up Next ({queue.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex-1 space-y-2 overflow-y-auto">
              {queue.length === 0 ? (
                <p className="text-sm text-zinc-500 text-center mt-10">Your queue is empty.</p>
              ) : (
                queue.map((song, idx) => {
                  const active = idx === currentIndex;
                  return (
                    <div
                      key={`${song._id}-${idx}`}
                      className={`flex items-center justify-between gap-2 rounded-xl p-2.5 transition-colors ${
                        active
                          ? 'bg-violet-500/10 dark:bg-lime-400/15 border border-violet-500/30 dark:border-lime-400/30'
                          : 'hover:bg-zinc-100 dark:hover:bg-zinc-900'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => playFromQueue(idx)}
                        className="flex flex-1 items-center gap-3 text-left min-w-0"
                      >
                        <img
                          src={song.coverUrl}
                          alt={song.title}
                          className="h-10 w-10 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p
                            className={`truncate text-sm font-bold ${
                              active
                                ? 'text-violet-700 dark:text-lime-400'
                                : 'text-zinc-900 dark:text-white'
                            }`}
                          >
                            {song.title}
                          </p>
                          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                            {song.artist}
                          </p>
                        </div>
                      </button>
                      <div className="flex items-center gap-1">
                        {active && <Play className="h-3.5 w-3.5 text-lime-400 fill-current" />}
                        <button
                          type="button"
                          onClick={() => removeFromQueue(idx)}
                          className="rounded-lg p-1.5 text-zinc-400 hover:text-rose-500"
                          aria-label="Remove from queue"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
