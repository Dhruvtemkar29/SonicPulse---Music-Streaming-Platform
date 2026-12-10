import { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Clock, Disc, Headphones, TrendingUp } from 'lucide-react';
import { getStats } from '../services/api';
import { useTheme } from '../context/ThemeContext';

export default function StatsPage({ onNotify }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { theme } = useTheme();

  useEffect(() => {
    const loadStats = async () => {
      setLoading(true);
      try {
        const res = await getStats();
        setStats(res.data);
      } catch {
        onNotify('error', 'Failed to load listening statistics.');
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid gap-4 sm:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-zinc-200 dark:bg-zinc-900" />
          ))}
        </div>
        <div className="h-72 rounded-2xl bg-zinc-200 dark:bg-zinc-900" />
      </div>
    );
  }

  if (!stats) return null;

  const isDark = theme === 'dark';

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-lime-400">
          Audio Telemetry
        </span>
        <h1 className="mt-1 text-2xl font-extrabold text-zinc-900 dark:text-white sm:text-4xl">
          Listening Activity
        </h1>
      </div>

      {/* Editorial Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#121217] p-5 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-xs font-bold uppercase tracking-wider">Listening Time</span>
            <Clock className="h-4 w-4 text-violet-600 dark:text-lime-400" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-zinc-900 dark:text-white">
            {stats.totalMinutes} <span className="text-sm font-semibold text-zinc-400">min</span>
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#121217] p-5 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-xs font-bold uppercase tracking-wider">Total Plays</span>
            <Headphones className="h-4 w-4 text-violet-600 dark:text-lime-400" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-zinc-900 dark:text-white">
            {stats.totalPlays}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#121217] p-5 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-xs font-bold uppercase tracking-wider">Top Artist</span>
            <TrendingUp className="h-4 w-4 text-violet-600 dark:text-lime-400" />
          </div>
          <p className="mt-3 truncate text-2xl font-extrabold text-zinc-900 dark:text-white">
            {stats.topArtists?.[0]?.name || '—'}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#121217] p-5 shadow-sm">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-xs font-bold uppercase tracking-wider">Favourite Genre</span>
            <Disc className="h-4 w-4 text-violet-600 dark:text-lime-400" />
          </div>
          <p className="mt-3 text-2xl font-extrabold text-zinc-900 dark:text-white">
            {stats.favoriteGenres?.[0]?.genre || '—'}
          </p>
        </div>
      </div>

      {/* Weekly Chart */}
      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#121217] p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-zinc-900 dark:text-white">
          Weekly Listening Activity (Minutes)
        </h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.weeklyActivity}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#27272a' : '#e4e4e7'} />
              <XAxis dataKey="day" stroke={isDark ? '#a1a1aa' : '#71717a'} fontSize={12} />
              <YAxis stroke={isDark ? '#a1a1aa' : '#71717a'} fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#18181b' : '#ffffff',
                  border: `1px solid ${isDark ? '#27272a' : '#e4e4e7'}`,
                  borderRadius: '12px',
                  color: isDark ? '#ffffff' : '#18181b',
                }}
              />
              <Bar
                dataKey="minutes"
                fill={isDark ? '#38bdf8' : '#0284c7'}
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Songs & Favourite Genres */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#121217] p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-zinc-900 dark:text-white">
            Most Played Tracks
          </h2>
          <div className="space-y-3">
            {stats.topSongs?.map((song, idx) => (
              <div
                key={song._id}
                className="flex items-center justify-between rounded-xl border border-zinc-100 dark:border-zinc-800/60 bg-zinc-50 dark:bg-zinc-950/60 p-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-5 text-xs font-bold text-zinc-400">#{idx + 1}</span>
                  <img
                    src={song.coverUrl}
                    alt={song.title}
                    className="h-10 w-10 rounded-lg object-cover shrink-0"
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
                <span className="text-xs font-bold text-violet-600 dark:text-lime-400">
                  {song.playCount} plays
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#121217] p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-zinc-900 dark:text-white">
            Favourite Genres
          </h2>
          <div className="space-y-3.5">
            {stats.favoriteGenres?.map((g) => (
              <div key={g.genre} className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                    {g.genre}
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-400">{g.count} plays</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-600 to-lime-400"
                    style={{
                      width: `${Math.min(100, (g.count / Math.max(1, stats.totalPlays)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
