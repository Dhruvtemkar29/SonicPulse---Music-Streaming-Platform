import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, Play, Compass, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getSongs } from '../services/api';
import { usePlayer } from '../context/PlayerContext';

const PAGES = [
  { label: 'Home', path: '/' },
  { label: 'Search', path: '/search' },
  { label: 'Smart Discovery', path: '/discover' },
  { label: 'Playlists', path: '/playlists' },
  { label: 'Artists', path: '/artists' },
  { label: 'Listening Stats', path: '/stats' },
  { label: 'Library', path: '/library' },
  { label: 'Profile & Settings', path: '/profile' },
];

export default function CommandPalette({ open, onClose }) {
  const [query, setQuery] = useState('');
  const [songs, setSongs] = useState([]);
  const navigate = useNavigate();
  const { playSong } = usePlayer();

  useEffect(() => {
    if (!open) return;
    getSongs({ search: query })
      .then((res) => setSongs((res.data || []).slice(0, 5)))
      .catch(() => {});
  }, [query, open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121217] shadow-2xl"
          >
            <div className="flex items-center border-b border-zinc-200 dark:border-zinc-800 px-4 py-3">
              <Search className="h-4 w-4 text-zinc-400 mr-3" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a page or play any song..."
                className="flex-1 bg-transparent text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none"
              />
              <button type="button" onClick={onClose} className="text-zinc-400 hover:text-zinc-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-3 space-y-4">
              {songs.length > 0 && (
                <div>
                  <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Tracks
                  </p>
                  {songs.map((s) => (
                    <button
                      key={s._id}
                      type="button"
                      onClick={() => {
                        playSong(s, songs);
                        onClose();
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-zinc-100 dark:hover:bg-zinc-800/70"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img src={s.coverUrl} alt={s.title} className="h-8 w-8 rounded-lg object-cover" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-zinc-900 dark:text-white">
                            {s.title}
                          </p>
                          <p className="truncate text-xs text-zinc-500">{s.artist}</p>
                        </div>
                      </div>
                      <Play className="h-3.5 w-3.5 text-lime-500 fill-current shrink-0" />
                    </button>
                  ))}
                </div>
              )}

              <div>
                <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Pages
                </p>
                {PAGES.filter((p) => p.label.toLowerCase().includes(query.toLowerCase())).map((p) => (
                  <button
                    key={p.path}
                    type="button"
                    onClick={() => {
                      navigate(p.path);
                      onClose();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/70"
                  >
                    <Compass className="h-4 w-4 text-violet-500 dark:text-lime-400" />
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
