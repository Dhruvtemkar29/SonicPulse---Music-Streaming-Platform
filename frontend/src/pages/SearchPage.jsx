import { useState, useEffect } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import { getSongs, saveToLibrary } from '../services/api';
import SongCard from '../components/SongCard';

const GENRES = ['All', 'Pop', 'Rock', 'Lo-fi', 'Classical', 'Hip-Hop'];

export default function SearchPage({ onNotify }) {
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('All');
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await getSongs({ search: query, genre });
        setSongs(res.data || []);
      } catch {
        onNotify('error', 'Failed to search songs.');
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query, genre]);

  const handleSave = async (song) => {
    try {
      await saveToLibrary({ itemType: 'song', songId: song._id });
      onNotify('success', `Saved "${song.title}" to your Library.`);
    } catch (err) {
      onNotify('error', err.response?.data?.message || 'Already in your Library.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-lime-400">
          Catalog
        </span>
        <h1 className="mt-1 text-2xl font-extrabold text-zinc-900 dark:text-white sm:text-4xl">
          Search
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Find songs, artists, albums, or filter by genre.
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-xl">
        <SearchIcon className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-zinc-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by song title, artist, or album..."
          className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121217] pl-12 pr-4 py-3 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:border-violet-500 dark:focus:border-lime-400 focus:outline-none"
        />
      </div>

      {/* Genre Pills */}
      <div className="flex flex-wrap gap-2">
        {GENRES.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGenre(g)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              genre === g
                ? 'bg-zinc-900 dark:bg-lime-400 text-lime-400 dark:text-zinc-950 shadow-sm'
                : 'border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121217] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-60 rounded-2xl bg-zinc-200 dark:bg-zinc-900" />
          ))}
        </div>
      ) : songs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 p-10 text-center">
          <p className="text-sm font-medium text-zinc-500">No matching tracks found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {songs.map((song) => (
            <SongCard key={song._id} song={song} songList={songs} onSave={handleSave} />
          ))}
        </div>
      )}
    </div>
  );
}
