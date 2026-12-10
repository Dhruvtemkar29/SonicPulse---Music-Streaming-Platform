import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  AlignLeft,
  ListMusic,
  Disc3,
  Sparkles,
} from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import AudioVisualizer from './AudioVisualizer';

function formatTime(sec) {
  if (!sec || Number.isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export default function NowPlayingModal({ open, onClose }) {
  const {
    currentSong,
    queue,
    currentIndex,
    isPlaying,
    progress,
    duration,
    isShuffle,
    repeatMode,
    togglePlay,
    nextSong,
    prevSong,
    seek,
    toggleShuffle,
    cycleRepeat,
    playFromQueue,
  } = usePlayer();

  if (!currentSong) return null;
  const totalDuration = duration || currentSong.durationSeconds || 0;
  const upNext = queue.slice(currentIndex + 1, currentIndex + 4);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-sky-50/90 dark:bg-black/90 backdrop-blur-3xl p-4 sm:p-8 overflow-y-auto transition-colors duration-300"
        >
          {/* Blurred Album Art Backdrop */}
          <div
            className="pointer-events-none absolute inset-0 opacity-20 dark:opacity-30 blur-3xl scale-110 bg-cover bg-center"
            style={{ backgroundImage: `url(${currentSong.coverUrl})` }}
          />
          <div className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-sky-400/20 blur-3xl" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Now Playing"
            className="absolute right-6 top-6 z-10 rounded-full border border-zinc-200 dark:border-white/15 bg-white/75 dark:bg-zinc-900/75 p-2.5 text-zinc-700 dark:text-white backdrop-blur-xl hover:border-sky-400 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="relative z-10 mx-auto grid w-full max-w-5xl gap-6 lg:grid-cols-12 lg:items-stretch">
            {/* Left: Glassmorphic Player Card */}
            <div className="lg:col-span-6 flex flex-col items-center justify-between text-center rounded-3xl border border-white/60 dark:border-white/10 bg-white/65 dark:bg-zinc-900/55 backdrop-blur-2xl p-6 sm:p-8 shadow-2xl">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-sky-600 dark:text-sky-400">
                <Disc3 className={`h-4 w-4 ${isPlaying ? 'animate-spin' : ''}`} />
                Now Playing • Hi-Fi 320kbps
              </div>

              <div className="relative my-5">
                <img
                  src={currentSong.coverUrl}
                  alt={currentSong.title}
                  className="aspect-square w-52 sm:w-64 rounded-3xl object-cover shadow-2xl ring-2 ring-sky-400/40"
                />
              </div>

              <div className="w-full max-w-sm">
                <div className="flex flex-wrap items-center justify-center gap-1.5 mb-2">
                  <span className="rounded-full bg-sky-500/15 px-3 py-0.5 text-[11px] font-bold text-sky-600 dark:text-sky-400">
                    {currentSong.genre}
                  </span>
                  <span className="rounded-full bg-zinc-200/70 dark:bg-white/10 px-3 py-0.5 text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                    {currentSong.mood} • {currentSong.activity}
                  </span>
                </div>

                <h2 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
                  {currentSong.title}
                </h2>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  {currentSong.artist} • {currentSong.album}
                </p>

                {/* Live Frequency Visualizer */}
                <div className="mt-4 h-12 w-full">
                  <AudioVisualizer height={48} barCount={32} />
                </div>

                {/* Progress */}
                <div className="mt-4 flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="w-9 text-right tabular-nums">{formatTime(progress)}</span>
                  <input
                    type="range"
                    min={0}
                    max={totalDuration || 100}
                    value={progress}
                    onChange={(e) => seek(Number(e.target.value))}
                    className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-zinc-200 dark:bg-zinc-800 accent-sky-500 dark:accent-sky-400"
                  />
                  <span className="w-9 tabular-nums">{formatTime(totalDuration)}</span>
                </div>

                {/* Controls */}
                <div className="mt-5 flex items-center justify-center gap-6">
                  <button
                    type="button"
                    onClick={toggleShuffle}
                    className={`transition-colors ${
                      isShuffle
                        ? 'text-sky-500 dark:text-sky-400'
                        : 'text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                    aria-label="Toggle Shuffle"
                  >
                    <Shuffle className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={prevSong}
                    className="text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white"
                    aria-label="Previous"
                  >
                    <SkipBack className="h-6 w-6" />
                  </button>
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="flex h-14 w-14 items-center justify-center rounded-full bg-sky-500 dark:bg-sky-400 text-white dark:text-black shadow-xl shadow-sky-500/25 hover:scale-105 transition-transform"
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                  >
                    {isPlaying ? (
                      <Pause className="h-6 w-6 fill-current" />
                    ) : (
                      <Play className="h-6 w-6 fill-current ml-0.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={nextSong}
                    className="text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white"
                    aria-label="Next"
                  >
                    <SkipForward className="h-6 w-6" />
                  </button>
                  <button
                    type="button"
                    onClick={cycleRepeat}
                    className={`transition-colors ${
                      repeatMode !== 'off'
                        ? 'text-sky-500 dark:text-sky-400'
                        : 'text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                    aria-label="Cycle Repeat"
                  >
                    {repeatMode === 'one' ? (
                      <Repeat1 className="h-5 w-5" />
                    ) : (
                      <Repeat className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Lyrics + Up Next Queue */}
            <div className="lg:col-span-6 flex flex-col gap-5">
              <div className="flex-1 rounded-3xl border border-white/60 dark:border-white/10 bg-white/65 dark:bg-zinc-900/55 p-6 backdrop-blur-2xl shadow-2xl max-h-72 overflow-y-auto">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-sky-400">
                    <AlignLeft className="h-4 w-4" />
                    Lyrics
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500">
                    <Sparkles className="h-3 w-3 text-sky-400" />
                    {currentSong.playCount || 0} plays
                  </span>
                </div>
                <pre className="whitespace-pre-wrap font-sans text-base leading-relaxed text-zinc-800 dark:text-zinc-200">
                  {currentSong.lyrics ||
                    'Feel the rhythm in the night,\nEvery frequency burning bright.\nLet the melody carry you away,\nInto the sound of a brand new day.'}
                </pre>
              </div>

              {/* Up Next */}
              <div className="rounded-3xl border border-white/60 dark:border-white/10 bg-white/65 dark:bg-zinc-900/55 p-5 backdrop-blur-2xl shadow-2xl">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-sky-400 mb-3">
                  <ListMusic className="h-4 w-4" />
                  Up Next ({upNext.length})
                </div>
                {upNext.length === 0 ? (
                  <p className="text-xs text-zinc-500">End of queue — play a playlist to queue more.</p>
                ) : (
                  <div className="space-y-2">
                    {upNext.map((track, i) => (
                      <button
                        key={`${track._id}-${i}`}
                        type="button"
                        onClick={() => playFromQueue(currentIndex + 1 + i)}
                        className="flex w-full items-center justify-between gap-3 rounded-2xl p-2 text-left hover:bg-sky-500/10 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={track.coverUrl}
                            alt={track.title}
                            className="h-10 w-10 rounded-xl object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-zinc-900 dark:text-white">
                              {track.title}
                            </p>
                            <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                              {track.artist}
                            </p>
                          </div>
                        </div>
                        <Play className="h-3.5 w-3.5 text-sky-500 fill-current shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
