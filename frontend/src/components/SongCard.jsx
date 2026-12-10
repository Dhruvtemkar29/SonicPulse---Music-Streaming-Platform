import { useState } from 'react';
import { Play, Pause, Heart, ListPlus, SkipForward, Bookmark } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import TiltCard from './TiltCard';
import EqualizerBars from './EqualizerBars';

export default function SongCard({ song, songList, onSave, isSaved = false }) {
  const { currentSong, isPlaying, playSong, togglePlay, addToQueue, playNext } = usePlayer();
  const [liked, setLiked] = useState(isSaved);
  const isCurrent = currentSong?._id === song._id;

  const handlePlayClick = () => {
    if (isCurrent) {
      togglePlay();
    } else {
      playSong(song, songList);
    }
  };

  const handleLike = () => {
    setLiked((prev) => !prev);
    if (onSave && !liked) {
      onSave(song);
    }
  };

  return (
    <TiltCard className="h-full">
      <div className="group relative flex h-full flex-col rounded-2xl border border-white/50 dark:border-white/10 bg-white/60 dark:bg-zinc-900/45 backdrop-blur-xl p-3.5 shadow-sm hover:shadow-xl hover:border-sky-400/50 transition-all duration-300">
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800">
          <img
            src={song.coverUrl}
            alt={song.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

          <button
            type="button"
            onClick={handlePlayClick}
            aria-label={isCurrent && isPlaying ? `Pause ${song.title}` : `Play ${song.title}`}
            className={`absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-sky-500 dark:bg-sky-400 text-white dark:text-black shadow-xl transition-all duration-200 ${
              isCurrent
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0'
            } hover:scale-110`}
          >
            {isCurrent && isPlaying ? (
              <Pause className="h-5 w-5 fill-current" />
            ) : (
              <Play className="h-5 w-5 fill-current ml-0.5" />
            )}
          </button>
        </div>

        <div className="mt-3.5 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-sm font-bold text-zinc-900 dark:text-white">
              {song.title}
            </h3>
            {isCurrent && <EqualizerBars isPlaying={isPlaying} barCount={3} />}
          </div>
          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{song.artist}</p>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <span className="rounded-md bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 text-[10px] font-semibold text-zinc-700 dark:text-zinc-300">
              {song.genre}
            </span>
            <span className="rounded-md bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-600 dark:text-sky-400">
              {song.mood}
            </span>
          </div>
        </div>

        {/* Action Bar: Like, Save, Play Next, Add to Queue */}
        <div className="mt-3 flex items-center justify-between border-t border-zinc-200/70 dark:border-white/10 pt-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLike}
              title={liked ? 'Liked' : 'Like'}
              className={`rounded-lg p-1.5 transition-colors ${
                liked
                  ? 'text-rose-500 bg-rose-500/10'
                  : 'text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10'
              }`}
              aria-label="Like track"
            >
              <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-current' : ''}`} />
            </button>

            {onSave && (
              <button
                type="button"
                onClick={() => onSave(song)}
                title="Save to Library"
                className="rounded-lg p-1.5 text-zinc-400 hover:text-sky-500 hover:bg-sky-500/10 transition-colors"
                aria-label="Save to Library"
              >
                <Bookmark className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => playNext(song)}
              title="Play Next"
              className="rounded-lg p-1.5 text-zinc-400 hover:text-sky-500 hover:bg-sky-500/10 transition-colors"
              aria-label="Play Next"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => addToQueue(song)}
              title="Add to Queue"
              className="rounded-lg p-1.5 text-zinc-400 hover:text-sky-500 hover:bg-sky-500/10 transition-colors"
              aria-label="Add to Queue"
            >
              <ListPlus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </TiltCard>
  );
}
