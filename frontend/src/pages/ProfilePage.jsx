import { useState, useEffect } from 'react';
import { User, Sparkles, Sliders, Check, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getPreferences, updatePreferences, getStats } from '../services/api';

const MOODS = ['Happy', 'Sad', 'Relaxed', 'Energetic'];
const ACTIVITIES = ['Studying', 'Gym', 'Travelling', 'Working'];
const GENRES = ['Pop', 'Rock', 'Lo-fi', 'Classical', 'Hip-Hop'];

export default function ProfilePage({ onNotify }) {
  const { user, token } = useAuth();
  const [favoriteMoods, setFavoriteMoods] = useState([]);
  const [favoriteActivities, setFavoriteActivities] = useState([]);
  const [favoriteGenres, setFavoriteGenres] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Local audio preferences
  const [highQuality, setHighQuality] = useState(true);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      try {
        const [prefRes, statsRes] = await Promise.all([getPreferences(), getStats()]);
        if (prefRes.data) {
          setFavoriteMoods(prefRes.data.favoriteMoods || []);
          setFavoriteActivities(prefRes.data.favoriteActivities || []);
          setFavoriteGenres(prefRes.data.favoriteGenres || []);
        }
        setStats(statsRes.data);
      } catch {
        onNotify('error', 'Failed to load profile data.');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const toggleItem = (list, setList, value) => {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updatePreferences({ favoriteMoods, favoriteActivities, favoriteGenres });
      onNotify('success', 'Profile preferences saved to MongoDB!');
    } catch {
      onNotify('error', 'Failed to save preferences.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-violet-600 dark:text-lime-400" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Profile Header */}
      <div className="flex flex-col gap-6 rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#121217] p-6 sm:flex-row sm:items-center sm:justify-between shadow-sm">
        <div className="flex items-center gap-5">
          <img
            src={
              user?.avatar ||
              'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
            }
            alt={user?.name || 'Alex Rivera'}
            className="h-20 w-20 rounded-full object-cover ring-4 ring-violet-500/30 dark:ring-lime-400/30"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
                {user?.name || 'Alex Rivera'}
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-lime-400/20 px-2.5 py-0.5 text-[11px] font-bold text-lime-600 dark:text-lime-400">
                <ShieldCheck className="h-3 w-3" />
                {token ? 'Verified' : 'Demo'}
              </span>
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
              {user?.email || 'alex@sonicpulse.app'}
            </p>
            <p className="text-xs text-zinc-400 mt-1">
              {stats?.totalMinutes || 0} mins listened • {stats?.totalPlays || 0} total plays
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-zinc-900 dark:bg-lime-400 px-6 py-2.5 text-sm font-bold text-lime-400 dark:text-zinc-950 shadow-md hover:opacity-90 disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
          Save Preferences
        </button>
      </div>

      {/* Discovery Preferences */}
      <div className="rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#121217] p-6 space-y-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-violet-600 dark:text-lime-400" />
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
            Taste &amp; Discovery Profile
          </h2>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">
              Favourite Moods
            </p>
            <div className="flex flex-wrap gap-2">
              {MOODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => toggleItem(favoriteMoods, setFavoriteMoods, m)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                    favoriteMoods.includes(m)
                      ? 'bg-violet-600 text-white'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">
              Preferred Activities
            </p>
            <div className="flex flex-wrap gap-2">
              {ACTIVITIES.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggleItem(favoriteActivities, setFavoriteActivities, a)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                    favoriteActivities.includes(a)
                      ? 'bg-zinc-900 dark:bg-lime-400 text-lime-400 dark:text-zinc-950'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">
              Favourite Genres
            </p>
            <div className="flex flex-wrap gap-2">
              {GENRES.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => toggleItem(favoriteGenres, setFavoriteGenres, g)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                    favoriteGenres.includes(g)
                      ? 'bg-emerald-500 text-zinc-950'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Audio & Playback Settings */}
      <div className="rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#121217] p-6 space-y-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Sliders className="h-5 w-5 text-violet-600 dark:text-lime-400" />
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
            Playback &amp; Audio Quality
          </h2>
        </div>

        <div className="flex items-center justify-between py-2 border-b border-zinc-100 dark:border-zinc-800">
          <div>
            <p className="text-sm font-semibold text-zinc-900 dark:text-white">
              Hi-Fi Audio Streaming (320 kbps)
            </p>
            <p className="text-xs text-zinc-500">Stream studio-grade audio when available</p>
          </div>
          <input
            type="checkbox"
            checked={highQuality}
            onChange={() => setHighQuality((v) => !v)}
            className="h-4 w-4 accent-lime-400 cursor-pointer"
          />
        </div>

        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm font-semibold text-zinc-900 dark:text-white">
              Auto-Play Next Track
            </p>
            <p className="text-xs text-zinc-500">Automatically continue to the next song in queue</p>
          </div>
          <input
            type="checkbox"
            checked={autoPlay}
            onChange={() => setAutoPlay((v) => !v)}
            className="h-4 w-4 accent-lime-400 cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
