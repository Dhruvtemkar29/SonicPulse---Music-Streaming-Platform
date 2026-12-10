import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, ChevronRight, Flame, Heart, ArrowRight, ListMusic, Sparkles, Mic2, Clock } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { getSongs, getPlaylists, getHistory, getStats, saveToLibrary } from '../services/api';
import { usePlayer } from '../context/PlayerContext';

export default function HomePage({ onNotify }) {
  const [featuredSongs, setFeaturedSongs] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [recentHistory, setRecentHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { playSong } = usePlayer();
  const navigate = useNavigate();

  useEffect(() => {
    const loadHome = async () => {
      setLoading(true);
      try {
        const [songsRes, playlistsRes, historyRes, statsRes] = await Promise.all([
          getSongs({ featured: 'true' }),
          getPlaylists(),
          getHistory(),
          getStats(),
        ]);
        setFeaturedSongs(songsRes.data || []);
        setPlaylists((playlistsRes.data || []).slice(0, 4));
        setRecentHistory(historyRes.data || []);
        setStats(statsRes.data);
      } catch {
        onNotify('error', 'Failed to load home feed.');
      } finally {
        setLoading(false);
      }
    };
    loadHome();
  }, []);

  const handleSaveSong = async (song, e) => {
    e?.stopPropagation();
    try {
      await saveToLibrary({ itemType: 'song', songId: song._id });
      onNotify('success', `Saved "${song.title}" to your Library.`);
    } catch (err) {
      onNotify('error', err.response?.data?.message || 'Could not save song.');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="h-64 rounded-3xl bg-zinc-200 dark:bg-zinc-900 lg:col-span-8" />
          <div className="h-64 rounded-3xl bg-zinc-200 dark:bg-zinc-900 lg:col-span-4" />
        </div>
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="h-64 rounded-3xl bg-zinc-200 dark:bg-zinc-900 lg:col-span-8" />
          <div className="h-64 rounded-3xl bg-zinc-200 dark:bg-zinc-900 lg:col-span-4" />
        </div>
      </div>
    );
  }

  const spotlight = featuredSongs[0];
  const quickList = featuredSongs.slice(1, 4);
  const newReleases = featuredSongs.slice(0, 3);
  const lastPlayed = recentHistory[0]?.songId || featuredSongs[1];

  return (
    <div className="space-y-6">
      {/* Row 1: Spotlight Banner (8 cols) + 3-Item Quick List (4 cols) */}
      <div className="grid gap-5 lg:grid-cols-12">
        {spotlight && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-3xl border border-white/50 dark:border-white/10 bg-gradient-to-br from-sky-400/90 via-sky-500/85 to-sky-700/90 dark:from-sky-500/30 dark:via-sky-900/40 dark:to-black/80 backdrop-blur-2xl p-6 sm:p-8 shadow-xl lg:col-span-8 flex flex-col justify-between min-h-[250px]"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="space-y-3 max-w-md z-10">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 dark:bg-sky-400/20 px-3 py-1 text-xs font-bold text-sky-700 dark:text-sky-300">
                  <Flame className="h-3.5 w-3.5" />
                  Popular
                </span>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                  {spotlight.title}
                </h1>
                <p className="text-xs sm:text-sm leading-relaxed text-white/85">
                  {spotlight.artist} • {spotlight.album} — {spotlight.genre} track curated for{' '}
                  {spotlight.activity.toLowerCase()} &amp; {spotlight.mood.toLowerCase()} vibes.
                </p>
                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => playSong(spotlight, featuredSongs)}
                    className="inline-flex items-center gap-2 rounded-full bg-white text-sky-700 dark:bg-sky-400 dark:text-black px-5 py-2.5 text-xs font-extrabold shadow-lg hover:scale-105 transition-transform"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Play Now
                  </button>
                  <span className="rounded-full bg-black/25 px-3 py-1.5 text-xs font-semibold text-white">
                    {spotlight.playCount} plays
                  </span>
                </div>
              </div>

              <img
                src={spotlight.coverUrl}
                alt={spotlight.title}
                className="h-40 w-40 sm:h-48 sm:w-48 rounded-3xl object-cover shadow-2xl ring-2 ring-white/30 shrink-0 self-center"
              />
            </div>
          </motion.div>
        )}

        {/* Right: 3-Item Quick List */}
        <div className="flex flex-col justify-between gap-3 lg:col-span-4">
          {quickList.map((song) => (
            <button
              key={song._id}
              type="button"
              onClick={() => playSong(song, featuredSongs)}
              className="group flex items-center justify-between gap-3 rounded-2xl border border-white/50 dark:border-white/10 bg-white/60 dark:bg-zinc-900/50 backdrop-blur-xl p-3 text-left shadow-sm hover:border-sky-400/60 hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={song.coverUrl}
                  alt={song.title}
                  className="h-14 w-14 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-zinc-900 dark:text-white">
                    {song.title}
                  </p>
                  <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                    {song.artist}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-sky-500 transition-colors shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Row 2: New Releases + Last Streamed (8 cols) | Your Statistic (4 cols) */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          {/* New Releases */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-zinc-900 dark:text-white">
                New Tracks
              </h2>
              <Link
                to="/search"
                className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
              >
                See More
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {newReleases.map((song) => (
                <div
                  key={song._id}
                  onClick={() => playSong(song, featuredSongs)}
                  className="group relative cursor-pointer overflow-hidden rounded-3xl border border-white/50 dark:border-white/10 bg-zinc-900 h-44 shadow-md"
                >
                  <img
                    src={song.coverUrl}
                    alt={song.title}
                    className="h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                  <div className="absolute top-3 left-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-black shadow">
                    <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleSaveSong(song, e)}
                    className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white hover:bg-sky-500 transition-colors"
                    aria-label="Save track"
                  >
                    <Heart className="h-3.5 w-3.5" />
                  </button>
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="truncate text-sm font-extrabold text-white">{song.title}</p>
                    <p className="truncate text-[11px] text-zinc-300">{song.artist}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Last Streamed */}
          {lastPlayed && (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-zinc-900 dark:text-white">
                  Last Streamed
                </h2>
                <Link
                  to="/library"
                  className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                >
                  See More
                </Link>
              </div>
              <div className="flex items-center justify-between gap-4 rounded-3xl border border-white/50 dark:border-white/10 bg-gradient-to-r from-sky-500/20 via-white/60 to-white/60 dark:from-sky-500/20 dark:via-zinc-900/60 dark:to-zinc-900/60 backdrop-blur-xl p-4 shadow-sm">
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src={lastPlayed.coverUrl}
                    alt={lastPlayed.title}
                    className="h-14 w-14 rounded-2xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-zinc-900 dark:text-white">
                      {lastPlayed.title}
                    </p>
                    <span className="inline-block mt-1 rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300">
                      {lastPlayed.genre}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="hidden sm:block text-right">
                    <p className="text-xs font-bold text-zinc-900 dark:text-white">
                      {Math.floor((lastPlayed.durationSeconds || 180) / 60)}m{' '}
                      {(lastPlayed.durationSeconds || 180) % 60}s
                    </p>
                    <p className="text-[11px] text-zinc-500">{lastPlayed.artist}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => playSong(lastPlayed, featuredSongs)}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-500 dark:bg-sky-400 text-white dark:text-black shadow-md hover:scale-105 transition-transform"
                    aria-label="Play last streamed"
                  >
                    <Play className="h-4 w-4 fill-current ml-0.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Your Statistic Radial Card */}
        <div className="lg:col-span-4 flex flex-col">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-zinc-900 dark:text-white">
              Your Statistic
            </h2>
            <Link
              to="/stats"
              className="text-zinc-500 hover:text-sky-500 transition-colors"
              aria-label="View full stats"
            >
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex flex-1 flex-col items-center justify-between rounded-3xl border border-white/50 dark:border-white/10 bg-white/60 dark:bg-zinc-900/50 backdrop-blur-2xl p-6 shadow-xl">
            {/* Glowing Radial Ring */}
            <div className="relative flex h-40 w-40 items-center justify-center rounded-full bg-gradient-to-tr from-sky-400 via-sky-500 to-cyan-300 p-1.5 shadow-lg shadow-sky-500/25">
              <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-white dark:bg-[#0b0e14]">
                <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  Total time
                </span>
                <span className="text-2xl font-extrabold text-zinc-900 dark:text-white">
                  {stats?.totalMinutes || 0}m
                </span>
              </div>
            </div>

            {/* 3 Circular Genre Badges */}
            <div className="mt-6 grid w-full grid-cols-3 gap-2 text-center">
              {(stats?.favoriteGenres || []).slice(0, 3).map((g) => (
                <div key={g.genre} className="flex flex-col items-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-500/15 text-xs font-extrabold text-sky-600 dark:text-sky-400 border border-sky-400/30">
                    {g.genre.slice(0, 2).toUpperCase()}
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-zinc-900 dark:text-white">
                    {g.count} plays
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Recommended Playlists */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-zinc-900 dark:text-white">
            <ListMusic className="h-4 w-4 text-sky-500" />
            Recommended Playlists
          </h2>
          <Link
            to="/playlists"
            className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
          >
            Manage All
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {playlists.map((pl) => (
            <div
              key={pl._id}
              className="group rounded-3xl border border-white/50 dark:border-white/10 bg-white/60 dark:bg-zinc-900/50 backdrop-blur-xl p-4 shadow-sm hover:border-sky-400/60 hover:shadow-lg transition-all"
            >
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-zinc-200 dark:bg-zinc-800">
                <img
                  src={pl.coverUrl}
                  alt={pl.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {pl.songs?.length > 0 && (
                  <button
                    type="button"
                    onClick={() => playSong(pl.songs[0], pl.songs)}
                    aria-label={`Play ${pl.name}`}
                    className="absolute bottom-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-sky-500 dark:bg-sky-400 text-white dark:text-black shadow-lg opacity-0 translate-y-1 transition-all group-hover:opacity-100 group-hover:translate-y-0"
                  >
                    <Play className="h-4 w-4 fill-current ml-0.5" />
                  </button>
                )}
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <h3 className="truncate text-sm font-bold text-zinc-900 dark:text-white">
                  {pl.name}
                </h3>
                <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-bold text-sky-600 dark:text-sky-400">
                  {pl.category}
                </span>
              </div>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                {pl.songs?.length || 0} tracks
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Row 4: Explore by Mood & Genre */}
      <section className="rounded-3xl border border-white/50 dark:border-white/10 bg-white/60 dark:bg-zinc-900/50 backdrop-blur-xl p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-sky-500" />
            <h2 className="text-sm font-extrabold text-zinc-900 dark:text-white">
              Explore by Mood &amp; Genre
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {['Happy', 'Relaxed', 'Energetic', 'Lo-fi', 'Pop', 'Rock', 'Classical', 'Hip-Hop'].map(
              (tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => navigate('/discover')}
                  className="rounded-full border border-zinc-200 dark:border-white/10 bg-white/80 dark:bg-zinc-800/80 px-3.5 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:border-sky-400 hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
                >
                  {tag}
                </button>
              )
            )}
          </div>
        </div>
      </section>
      {/* Row 5: Top Artists */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-zinc-900 dark:text-white">
            <Mic2 className="h-4 w-4 text-sky-500" />
            Top Artists
          </h2>
          <Link
            to="/artists"
            className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
          >
            View All
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {featuredSongs.slice(0, 6).map((song) => (
            <button
              key={`artist-${song._id}`}
              type="button"
              onClick={() => playSong(song, featuredSongs)}
              className="group flex flex-col items-center rounded-3xl border border-white/50 dark:border-white/10 bg-white/60 dark:bg-zinc-900/50 backdrop-blur-xl p-4 text-center shadow-sm hover:border-sky-400/60 hover:shadow-md transition-all"
            >
              <img
                src={song.coverUrl}
                alt={song.artist}
                className="h-16 w-16 rounded-full object-cover ring-2 ring-sky-400/40 group-hover:scale-105 transition-transform"
              />
              <p className="mt-2.5 truncate w-full text-xs font-bold text-zinc-900 dark:text-white">
                {song.artist}
              </p>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400">{song.genre}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Row 6: Recently Played */}
      {recentHistory.length > 0 && (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-zinc-900 dark:text-white">
              <Clock className="h-4 w-4 text-sky-500" />
              Recently Played
            </h2>
            <Link
              to="/stats"
              className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
            >
              Listening Stats
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {recentHistory.slice(0, 6).map((entry) =>
              entry.songId ? (
                <button
                  key={entry._id}
                  type="button"
                  onClick={() => playSong(entry.songId, featuredSongs)}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/50 dark:border-white/10 bg-white/60 dark:bg-zinc-900/50 backdrop-blur-xl p-3 text-left hover:border-sky-400/60 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={entry.songId.coverUrl}
                      alt={entry.songId.title}
                      className="h-11 w-11 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-zinc-900 dark:text-white">
                        {entry.songId.title}
                      </p>
                      <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                        {entry.songId.artist}
                      </p>
                    </div>
                  </div>
                  <Play className="h-3.5 w-3.5 text-sky-500 fill-current shrink-0" />
                </button>
              ) : null
            )}
          </div>
        </section>
      )}
    </div>
  );
}
