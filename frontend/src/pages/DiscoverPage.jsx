import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  RefreshCw,
  BookmarkCheck,
  Smile,
  CloudRain,
  Coffee,
  Zap,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react';
import { getRecommendations, saveToLibrary, sendRecommendationFeedback, updatePreferences } from '../services/api';
import SongCard from '../components/SongCard';

const MOOD_CARDS = [
  { name: 'All', label: 'All Moods', icon: Sparkles, gradient: 'from-zinc-700 to-zinc-900' },
  { name: 'Happy', label: 'Happy', icon: Smile, gradient: 'from-amber-400 to-orange-500' },
  { name: 'Sad', label: 'Melancholy', icon: CloudRain, gradient: 'from-blue-500 to-indigo-600' },
  { name: 'Relaxed', label: 'Relaxed', icon: Coffee, gradient: 'from-emerald-400 to-teal-600' },
  { name: 'Energetic', label: 'Energetic', icon: Zap, gradient: 'from-fuchsia-500 to-violet-600' },
];

const ACTIVITIES = ['All', 'Studying', 'Gym', 'Travelling', 'Working'];
const GENRES = ['All', 'Pop', 'Rock', 'Lo-fi', 'Classical', 'Hip-Hop'];

export default function DiscoverPage({ onNotify }) {
  const [mood, setMood] = useState('All');
  const [activity, setActivity] = useState('All');
  const [genre, setGenre] = useState('All');
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({});

  const fetchRecommendations = useCallback(async (shuffle = false) => {
    try {
      const res = await getRecommendations({
        mood,
        activity,
        genre,
        shuffle: shuffle ? 'true' : 'false',
      });
      setSongs(res.data || []);
    } catch {
      onNotify('error', 'Failed to load recommendations.');
    } finally {
      setLoading(false);
    }
  }, [mood, activity, genre, onNotify]);

  useEffect(() => {
    let active = true;
    getRecommendations({ mood, activity, genre, shuffle: 'false' })
      .then((response) => {
        if (active) setSongs(response.data || []);
      })
      .catch(() => {
        if (active) onNotify('error', 'Failed to load recommendations.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mood, activity, genre, onNotify]);

  const handleSavePreferences = async () => {
    try {
      await updatePreferences({
        favoriteMoods: mood !== 'All' ? [mood] : [],
        favoriteActivities: activity !== 'All' ? [activity] : [],
        favoriteGenres: genre !== 'All' ? [genre] : [],
      });
      onNotify('success', 'Discovery preferences saved!');
    } catch {
      onNotify('error', 'Failed to save preferences.');
    }
  };

  const handleSaveSong = async (song) => {
    try {
      await saveToLibrary({ itemType: 'song', songId: song._id });
      onNotify('success', `Saved "${song.title}" to your Library.`);
    } catch (err) {
      onNotify('error', err.response?.data?.message || 'Already saved in Library.');
    }
  };

  const handleFeedback = async (song, sentiment) => {
    try {
      await sendRecommendationFeedback({ songId: song._id, sentiment });
      setFeedback((previous) => ({ ...previous, [song._id]: sentiment }));
      if (sentiment === 'dislike') setSongs((previous) => previous.filter((item) => item._id !== song._id));
      onNotify('success', sentiment === 'like' ? 'We’ll look for more tracks like this.' : 'We’ll show you fewer tracks like this.');
    } catch (error) {
      onNotify('error', error.response?.data?.message || 'Could not save your recommendation feedback.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-lime-400">
            <Sparkles className="h-3.5 w-3.5" />
            Smart Music Discovery
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-zinc-900 dark:text-white sm:text-4xl">
            Tune Into Your Vibe
          </h1>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleSavePreferences}
            className="inline-flex items-center gap-2 rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 py-2 text-xs font-bold text-zinc-800 dark:text-zinc-200 hover:border-violet-500 dark:hover:border-lime-400 transition-colors"
          >
            <BookmarkCheck className="h-4 w-4 text-violet-600 dark:text-lime-400" />
            Save Preferences
          </button>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              fetchRecommendations(true);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-zinc-900 dark:bg-lime-400 px-5 py-2 text-xs font-bold text-lime-400 dark:text-zinc-950 shadow-md hover:scale-105 transition-transform"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh Mix
          </button>
        </div>
      </div>

      {/* Expressive Mood Cards */}
      <div>
        <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Select Mood
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {MOOD_CARDS.map((m) => {
            const Icon = m.icon;
            const active = mood === m.name;
            return (
              <motion.button
                key={m.name}
                type="button"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  setLoading(true);
                  setMood(m.name);
                }}
                className={`relative overflow-hidden rounded-2xl p-4 text-left transition-all ${
                  active
                    ? `bg-gradient-to-br ${m.gradient} text-white shadow-lg ring-2 ring-lime-400/60`
                    : 'border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121217] text-zinc-800 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-zinc-700'
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? 'text-white' : 'text-violet-500 dark:text-lime-400'}`} />
                <p className="mt-3 text-sm font-bold">{m.label}</p>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Activity & Genre Pills */}
      <div className="grid gap-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#121217] p-5 md:grid-cols-2">
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Activity
          </label>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {ACTIVITIES.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => {
                  setLoading(true);
                  setActivity(a);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  activity === a
                    ? 'bg-violet-600 text-white shadow-sm'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Genre
          </label>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {GENRES.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setLoading(true);
                  setGenre(g);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  genre === g
                    ? 'bg-zinc-900 dark:bg-lime-400 text-lime-400 dark:text-zinc-950 shadow-sm'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <AnimatePresence mode="wait">
        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-60 rounded-2xl bg-zinc-200 dark:bg-zinc-900" />
            ))}
          </div>
        ) : songs.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 p-10 text-center"
          >
            <p className="text-sm text-zinc-500">No recommendations found for this combination.</p>
          </motion.div>
        ) : (
          <motion.div
            key={`${mood}-${activity}-${genre}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
          >
            {songs.map((song) => (
              <div key={song._id} className="min-w-0">
                <SongCard song={song} songList={songs} onSave={handleSaveSong} />
                <div className="mt-2 flex min-h-9 items-center justify-between gap-2 px-1">
                  <span className="min-w-0 truncate text-[11px] text-zinc-500" title={song.recommendationReason}>{song.recommendationReason || 'Picked for your mix'}</span>
                  <div className="flex shrink-0 items-center gap-1">
                    <button type="button" title="More like this" aria-label={`More like ${song.title}`} onClick={() => handleFeedback(song, 'like')} className={`rounded p-1.5 transition-colors ${feedback[song._id] === 'like' ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-400 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-950/30'}`}><ThumbsUp className="h-3.5 w-3.5" /></button>
                    <button type="button" title="Less like this" aria-label={`Less like ${song.title}`} onClick={() => handleFeedback(song, 'dislike')} className="rounded p-1.5 text-zinc-400 transition-colors hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/30"><ThumbsDown className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
