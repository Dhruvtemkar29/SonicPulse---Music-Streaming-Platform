import { useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  AlertTriangle,
  Music,
  Shuffle,
  Repeat,
  Repeat1,
  ListOrdered,
  Maximize2,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { usePlayer } from '../context/PlayerContext';
import EqualizerBars from './EqualizerBars';
import NowPlayingModal from './NowPlayingModal';
import QueueDrawer from './QueueDrawer';

function formatTime(sec) {
  if (!sec || Number.isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export default function PlayerBar() {
  const [cinemaOpen, setCinemaOpen] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);

  const {
    currentSong,
    isPlaying,
    progress,
    duration,
    volume,
    audioError,
    isShuffle,
    repeatMode,
    togglePlay,
    nextSong,
    prevSong,
    seek,
    setVolume,
    toggleShuffle,
    cycleRepeat,
  } = usePlayer();

  const totalDuration = duration || currentSong?.durationSeconds || 0;

  return (
    <>
      <div className="fixed bottom-3 left-3 right-3 z-40 mx-auto max-w-6xl">
        <footer className="rounded-2xl border border-white/50 dark:border-white/10 bg-white/60 dark:bg-zinc-900/50 backdrop-blur-2xl px-4 py-3 shadow-2xl shadow-black/15 dark:shadow-black/60 transition-colors duration-300">
          {audioError && (
            <div className="mb-2 flex items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-300">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{audioError}</span>
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Track Info + Click to Open Cinema Mode */}
            <div className="flex items-center gap-3 sm:w-1/4 min-w-0">
              {currentSong ? (
                <button
                  type="button"
                  onClick={() => setCinemaOpen(true)}
                  className="flex items-center gap-3 min-w-0 text-left group"
                  title="Open Now Playing Cinema Mode"
                >
                  <motion.div
                    animate={{ rotate: isPlaying ? 360 : 0 }}
                    transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                    className="relative h-12 w-12 shrink-0 rounded-full overflow-hidden ring-2 ring-lime-400/50 shadow-md"
                  >
                    <img
                      src={currentSong.coverUrl}
                      alt={currentSong.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 m-auto h-3 w-3 rounded-full bg-zinc-950 border border-white/40" />
                  </motion.div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-bold text-zinc-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-lime-400 transition-colors">
                        {currentSong.title}
                      </p>
                      <EqualizerBars isPlaying={isPlaying} barCount={3} />
                    </div>
                    <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                      {currentSong.artist}
                    </p>
                  </div>
                </button>
              ) : (
                <div className="flex items-center gap-3 text-zinc-400">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                    <Music className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                      Ready to Play
                    </p>
                    <p className="text-xs text-zinc-500">Select any track</p>
                  </div>
                </div>
              )}
            </div>

            {/* Controls + Progress */}
            <div className="flex flex-1 flex-col items-center gap-1.5 max-w-xl">
              <div className="flex items-center gap-4 sm:gap-5">
                <button
                  type="button"
                  onClick={toggleShuffle}
                  aria-label="Toggle Shuffle"
                  className={`transition-colors ${isShuffle
                      ? 'text-violet-600 dark:text-lime-400'
                      : 'text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                >
                  <Shuffle className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={prevSong}
                  disabled={!currentSong}
                  aria-label="Previous track"
                  className="text-zinc-500 dark:text-zinc-400 transition-colors hover:text-zinc-900 dark:hover:text-white disabled:opacity-30"
                >
                  <SkipBack className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  onClick={togglePlay}
                  disabled={!currentSong}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-500 dark:bg-sky-400 text-white dark:text-black shadow-lg shadow-sky-500/25 transition-transform hover:scale-105 disabled:opacity-30"
                >
                  {isPlaying ? (
                    <Pause className="h-5 w-5 fill-current" />
                  ) : (
                    <Play className="h-5 w-5 fill-current ml-0.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={nextSong}
                  disabled={!currentSong}
                  aria-label="Next track"
                  className="text-zinc-500 dark:text-zinc-400 transition-colors hover:text-zinc-900 dark:hover:text-white disabled:opacity-30"
                >
                  <SkipForward className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  onClick={cycleRepeat}
                  aria-label="Cycle Repeat Mode"
                  className={`transition-colors ${repeatMode !== 'off'
                      ? 'text-violet-600 dark:text-lime-400'
                      : 'text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                >
                  {repeatMode === 'one' ? (
                    <Repeat1 className="h-4 w-4" />
                  ) : (
                    <Repeat className="h-4 w-4" />
                  )}
                </button>
              </div>

              <div className="flex w-full items-center gap-2.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                <span className="w-9 text-right tabular-nums">{formatTime(progress)}</span>
                <input
                  type="range"
                  min={0}
                  max={totalDuration || 100}
                  value={progress}
                  disabled={!currentSong}
                  onChange={(e) => seek(Number(e.target.value))}
                  className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-zinc-200 dark:bg-zinc-800 accent-violet-600 dark:accent-lime-400 disabled:cursor-default"
                />
                <span className="w-9 tabular-nums">{formatTime(totalDuration)}</span>
              </div>
            </div>

            {/* Volume + Queue + Cinema */}
            <div className="hidden sm:flex items-center justify-end gap-3 sm:w-1/4">
              <button
                type="button"
                onClick={() => setQueueOpen(true)}
                aria-label="Open Queue"
                className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                title="Up Next Queue"
              >
                <ListOrdered className="h-4 w-4" />
              </button>

              {currentSong && (
                <button
                  type="button"
                  onClick={() => setCinemaOpen(true)}
                  aria-label="Open Now Playing"
                  className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                  title="Cinema Mode & Lyrics"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setVolume(volume === 0 ? 0.75 : 0)}
                aria-label="Toggle mute"
                className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              >
                {volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="Volume"
                className="h-1.5 w-20 cursor-pointer appearance-none rounded-full bg-zinc-200 dark:bg-zinc-800 accent-violet-600 dark:accent-lime-400"
              />
            </div>
          </div>
        </footer>
      </div>

      <NowPlayingModal open={cinemaOpen} onClose={() => setCinemaOpen(false)} />
      <QueueDrawer open={queueOpen} onClose={() => setQueueOpen(false)} />
    </>
  );
}
