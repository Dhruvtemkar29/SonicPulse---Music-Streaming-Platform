import { useState, useEffect } from 'react';
import { Trash2, Play, Loader2, Heart, ListMusic } from 'lucide-react';
import { getLibrary, removeFromLibrary } from '../services/api';
import { usePlayer } from '../context/PlayerContext';

export default function LibraryPage({ onNotify }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { playSong } = usePlayer();

  const loadLibrary = async () => {
    setLoading(true);
    try {
      const res = await getLibrary();
      setItems(res.data || []);
    } catch {
      onNotify('error', 'Failed to load library.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLibrary();
  }, []);

  const handleRemove = async (id) => {
    try {
      await removeFromLibrary(id);
      setItems((prev) => prev.filter((item) => item._id !== id));
      onNotify('success', 'Removed from Library.');
    } catch {
      onNotify('error', 'Failed to remove item.');
    }
  };

  const savedSongs = items.filter((i) => i.itemType === 'song' && i.songId);
  const savedPlaylists = items.filter((i) => i.itemType === 'playlist' && i.playlistId);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-violet-600 dark:text-lime-400" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-lime-400">
          Personal Vault
        </span>
        <h1 className="mt-1 text-2xl font-extrabold text-zinc-900 dark:text-white sm:text-4xl">
          Your Library
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          All your saved tracks and bookmarked playlists in one place.
        </p>
      </div>

      {/* Saved Songs */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-bold text-zinc-900 dark:text-white">
          <Heart className="h-5 w-5 text-rose-500" />
          Saved Songs ({savedSongs.length})
        </h2>
        {savedSongs.length === 0 ? (
          <p className="text-sm text-zinc-500">No saved songs yet.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {savedSongs.map((entry) => (
              <div
                key={entry._id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#121217] p-3 shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => playSong(entry.songId)}
                  className="flex flex-1 items-center gap-3 text-left min-w-0"
                >
                  <img
                    src={entry.songId.coverUrl}
                    alt={entry.songId.title}
                    className="h-12 w-12 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-zinc-900 dark:text-white">
                      {entry.songId.title}
                    </p>
                    <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                      {entry.songId.artist}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleRemove(entry._id)}
                  className="rounded-lg p-2 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-500"
                  aria-label="Remove saved song"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Saved Playlists */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-bold text-zinc-900 dark:text-white">
          <ListMusic className="h-5 w-5 text-violet-600 dark:text-lime-400" />
          Saved Playlists ({savedPlaylists.length})
        </h2>
        {savedPlaylists.length === 0 ? (
          <p className="text-sm text-zinc-500">No saved playlists yet.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {savedPlaylists.map((entry) => (
              <div
                key={entry._id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#121217] p-4 shadow-sm"
              >
                <div className="min-w-0">
                  <h3 className="truncate text-base font-bold text-zinc-900 dark:text-white">
                    {entry.playlistId.name}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {entry.playlistId.category} • {entry.playlistId.songs?.length || 0} songs
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {entry.playlistId.songs?.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        playSong(entry.playlistId.songs[0], entry.playlistId.songs)
                      }
                      className="rounded-full bg-zinc-900 dark:bg-lime-400 p-2 text-lime-400 dark:text-zinc-950 hover:scale-105 transition-transform"
                      aria-label="Play playlist"
                    >
                      <Play className="h-4 w-4 fill-current" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemove(entry._id)}
                    className="rounded-lg p-2 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-500"
                    aria-label="Remove saved playlist"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
