import { useState, useEffect, useMemo } from 'react';
import { Play, Mic2, Loader2 } from 'lucide-react';
import { getSongs } from '../services/api';
import { usePlayer } from '../context/PlayerContext';
import TiltCard from '../components/TiltCard';

export default function ArtistsPage({ onNotify }) {
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { playSong } = usePlayer();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await getSongs();
        setSongs(res.data || []);
      } catch {
        onNotify('error', 'Failed to load artists.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const artists = useMemo(() => {
    const map = {};
    songs.forEach((s) => {
      if (!map[s.artist]) {
        map[s.artist] = {
          name: s.artist,
          coverUrl: s.coverUrl,
          genre: s.genre,
          totalPlays: 0,
          tracks: [],
        };
      }
      map[s.artist].tracks.push(s);
      map[s.artist].totalPlays += s.playCount || 0;
    });
    return Object.values(map).sort((a, b) => b.totalPlays - a.totalPlays);
  }, [songs]);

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
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-lime-400">
          <Mic2 className="h-3.5 w-3.5" />
          Creators
        </span>
        <h1 className="mt-1 text-2xl font-extrabold text-zinc-900 dark:text-white sm:text-4xl">
          Featured Artists
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Explore artists in the catalog and stream their discography.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {artists.map((artist) => (
          <TiltCard key={artist.name}>
            <div className="group rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#121217] p-5 shadow-sm hover:shadow-xl transition-all">
              <div className="relative mx-auto h-36 w-36 overflow-hidden rounded-full ring-4 ring-zinc-100 dark:ring-zinc-800">
                <img
                  src={artist.coverUrl}
                  alt={artist.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <button
                  type="button"
                  onClick={() => playSong(artist.tracks[0], artist.tracks)}
                  aria-label={`Play ${artist.name}`}
                  className="absolute inset-0 m-auto flex h-12 w-12 items-center justify-center rounded-full bg-lime-400 text-zinc-950 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Play className="h-5 w-5 fill-current ml-0.5" />
                </button>
              </div>

              <div className="mt-4 text-center">
                <h3 className="truncate text-base font-extrabold text-zinc-900 dark:text-white">
                  {artist.name}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  {artist.genre} • {artist.tracks.length} tracks
                </p>
                <p className="mt-2 text-xs font-bold text-violet-600 dark:text-lime-400">
                  {artist.totalPlays} total plays
                </p>
              </div>
            </div>
          </TiltCard>
        ))}
      </div>
    </div>
  );
}
