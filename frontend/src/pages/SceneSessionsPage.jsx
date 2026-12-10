import { useEffect, useState } from 'react';
import { ArrowRight, Clock3, Focus, Headphones, MoonStar, Play, Sparkles, Zap } from 'lucide-react';
import { getRecommendations } from '../services/api';
import { usePlayer } from '../context/PlayerContext';

const SCENES = [
  { id: 'focus', title: 'Deep focus', detail: 'Settle in. Let the noise fall away.', mood: 'Relaxed', activity: 'Studying', genre: 'Lo-fi', minutes: 25, icon: Focus, color: 'from-cyan-500 to-blue-700' },
  { id: 'drive', title: 'Night drive', detail: 'A slow build for the long way home.', mood: 'Relaxed', activity: 'Travelling', genre: 'Rock', minutes: 45, icon: MoonStar, color: 'from-indigo-500 to-slate-800' },
  { id: 'reset', title: 'Energy reset', detail: 'Get moving, one track at a time.', mood: 'Energetic', activity: 'Gym', genre: 'Rock', minutes: 20, icon: Zap, color: 'from-orange-400 to-rose-600' },
  { id: 'morning', title: 'Slow morning', detail: 'A brighter start, without the rush.', mood: 'Happy', activity: 'Working', genre: 'Classical', minutes: 30, icon: Sparkles, color: 'from-emerald-500 to-teal-700' },
];

function formatRemaining(milliseconds) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export default function SceneSessionsPage({ onNotify }) {
  const { startTimedSession, sessionEndsAt, currentSong } = usePlayer();
  const [now, setNow] = useState(0);
  const [starting, setStarting] = useState('');

  useEffect(() => {
    if (!sessionEndsAt) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [sessionEndsAt]);

  const remaining = sessionEndsAt && now ? Math.max(0, sessionEndsAt - now) : 0;

  const beginScene = async (scene) => {
    setStarting(scene.id);
    try {
      const response = await getRecommendations({
        mood: scene.mood,
        activity: scene.activity,
        genre: scene.genre,
        shuffle: 'true',
      });
      if (!response.data?.length) {
        onNotify('error', 'No tracks match this scene yet. Try Discover to broaden your mix.');
        return;
      }
      startTimedSession(response.data, scene.minutes);
      onNotify('success', `${scene.title} started for ${scene.minutes} minutes.`);
    } catch {
      onNotify('error', 'Could not build this session. Please try again.');
    } finally {
      setStarting('');
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-sky-400">
            <Headphones className="h-4 w-4" /> Listening, with intention
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-zinc-900 dark:text-white">Set the scene</h1>
          <p className="mt-2 max-w-xl text-sm text-zinc-600 dark:text-zinc-400">Choose a moment. We’ll shape a mix around it and give it a natural stopping point.</p>
        </div>
        {sessionEndsAt && remaining > 0 && (
          <div className="flex items-center gap-3 border-l-2 border-sky-500 pl-4" aria-live="polite">
            <Clock3 className="h-5 w-5 text-sky-500" />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Session ends in</p>
              <p className="font-mono text-xl font-bold tabular-nums text-zinc-900 dark:text-white">{formatRemaining(remaining)}</p>
            </div>
          </div>
        )}
      </header>

      {currentSong && sessionEndsAt && remaining > 0 && (
        <div className="flex items-center gap-3 border-y border-zinc-200 py-3 dark:border-zinc-800">
          <img src={currentSong.coverUrl} alt="" className="h-11 w-11 rounded-md object-cover" />
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Now in your scene</p>
            <p className="truncate text-sm font-bold text-zinc-900 dark:text-white">{currentSong.title} <span className="font-normal text-zinc-500">by {currentSong.artist}</span></p>
          </div>
        </div>
      )}

      <div className="grid gap-0 border-y border-zinc-200 dark:border-zinc-800 sm:grid-cols-2 sm:gap-x-8">
        {SCENES.map((scene, index) => {
          const Icon = scene.icon;
          const isActive = sessionEndsAt && remaining > 0 && starting !== scene.id;
          return (
            <article key={scene.id} className={`group flex min-h-44 items-center gap-5 py-6 ${index > 1 ? 'border-t border-zinc-200 dark:border-zinc-800' : ''} ${index % 2 === 1 ? 'sm:border-l sm:pl-8' : ''} ${index === 2 ? 'sm:border-t-0' : ''}`}>
              <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${scene.color} text-white shadow-lg`}>
                <Icon className="h-7 w-7" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <h2 className="text-lg font-bold text-zinc-900 dark:text-white">{scene.title}</h2>
                  <span className="text-xs font-medium text-zinc-500">{scene.minutes} min</span>
                </div>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{scene.detail}</p>
                <button type="button" disabled={Boolean(starting)} onClick={() => beginScene(scene)} className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-sky-700 hover:text-sky-500 disabled:opacity-50 dark:text-sky-400">
                  {starting === scene.id ? 'Building your mix…' : isActive ? 'Replace current session' : 'Start session'}
                  {starting === scene.id ? <Clock3 className="h-4 w-4 animate-pulse" /> : isActive ? <ArrowRight className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
                </button>
              </div>
            </article>
          );
        })}
      </div>
      <p className="text-xs text-zinc-500">Tracks are selected from your current SonicPulse catalog using each scene’s mood, activity, and genre.</p>
    </div>
  );
}