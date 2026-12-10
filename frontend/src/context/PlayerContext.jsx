import { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';
import { recordHistory } from '../services/api';

const PlayerContext = createContext(null);

export function PlayerProvider({ children }) {
  const audioRef = useRef(new Audio());
  const sessionTimerRef = useRef(null);
  const analyserRef = useRef(null);
  const audioCtxRef = useRef(null);
  const sourceConnectedRef = useRef(false);

  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.75);
  const [audioError, setAudioError] = useState(null);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState('off'); // 'off' | 'all' | 'one'
  const [sessionEndsAt, setSessionEndsAt] = useState(null);

  const currentSong = currentIndex >= 0 && queue[currentIndex] ? queue[currentIndex] : null;

  const initAudioAnalyser = useCallback(() => {
    // Do not set crossOrigin='anonymous' on external MP3s without CORS headers,
    // as it causes browsers to block playback. AudioVisualizer uses its smooth
    // harmonic spectrum when analyserRef is null.
  }, []);

  useEffect(() => {
    audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;

    const handleTimeUpdate = () => setProgress(audio.currentTime || 0);
    const handleLoadedMetadata = () => setDuration(audio.duration || 0);
    const handleEnded = () => {
      if (repeatMode === 'one') {
        audio.currentTime = 0;
        audio.play().catch(() => {});
        return;
      }
      if (isShuffle && queue.length > 1) {
        const nextIdx = Math.floor(Math.random() * queue.length);
        setCurrentIndex(nextIdx);
        return;
      }
      if (currentIndex < queue.length - 1) {
        setCurrentIndex((i) => i + 1);
      } else if (repeatMode === 'all' && queue.length > 0) {
        setCurrentIndex(0);
      } else {
        setIsPlaying(false);
      }
    };
    const handleError = () => {
      setIsPlaying(false);
      setAudioError('Playback unavailable: unable to load audio stream for this track.');
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [currentIndex, queue.length, isShuffle, repeatMode]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!currentSong) return;

    setAudioError(null);
    setProgress(0);
    audio.src = currentSong.audioUrl;

    initAudioAnalyser();
    if (audioCtxRef.current?.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlaying(true);
          recordHistory(currentSong._id, currentSong.durationSeconds).catch(() => {});
        })
        .catch(() => {
          setIsPlaying(false);
          setAudioError('Playback blocked or audio source unavailable. Click play to retry.');
        });
    }
  }, [currentSong?._id, initAudioAnalyser]);

  const playSong = useCallback((song, songList = null) => {
    if (songList && songList.length > 0) {
      const idx = songList.findIndex((s) => s._id === song._id);
      setQueue(songList);
      setCurrentIndex(idx >= 0 ? idx : 0);
    } else {
      setQueue([song]);
      setCurrentIndex(0);
    }
  }, []);

  const startTimedSession = useCallback((songs, durationMinutes) => {
    if (!songs?.length || !Number.isFinite(durationMinutes) || durationMinutes <= 0) return false;
    if (sessionTimerRef.current) clearTimeout(sessionTimerRef.current);
    const endsAt = Date.now() + durationMinutes * 60 * 1000;
    setSessionEndsAt(endsAt);
    playSong(songs[0], songs);
    sessionTimerRef.current = setTimeout(() => {
      audioRef.current.pause();
      setIsPlaying(false);
      setSessionEndsAt(null);
      sessionTimerRef.current = null;
    }, durationMinutes * 60 * 1000);
    return true;
  }, [playSong]);

  useEffect(() => () => {
    if (sessionTimerRef.current) clearTimeout(sessionTimerRef.current);
  }, []);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!currentSong) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      setAudioError(null);
      if (audioCtxRef.current?.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          setIsPlaying(false);
          setAudioError('Playback unavailable for this track.');
        });
    }
  }, [currentSong, isPlaying]);

  const nextSong = useCallback(() => {
    if (queue.length === 0) return;
    if (isShuffle && queue.length > 1) {
      setCurrentIndex(Math.floor(Math.random() * queue.length));
    } else {
      setCurrentIndex((prev) => (prev + 1) % queue.length);
    }
  }, [queue.length, isShuffle]);

  const prevSong = useCallback(() => {
    if (queue.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + queue.length) % queue.length);
  }, [queue.length]);

  const seek = useCallback((time) => {
    const audio = audioRef.current;
    audio.currentTime = time;
    setProgress(time);
  }, []);

  const toggleShuffle = useCallback(() => setIsShuffle((s) => !s), []);
  const cycleRepeat = useCallback(() => {
    setRepeatMode((m) => (m === 'off' ? 'all' : m === 'all' ? 'one' : 'off'));
  }, []);

  const playFromQueue = useCallback((idx) => {
    setCurrentIndex(idx);
  }, []);

  const addToQueue = useCallback(
    (song) => {
      setQueue((prev) => {
        if (prev.length === 0) {
          setCurrentIndex(0);
          return [song];
        }
        return [...prev, song];
      });
    },
    []
  );

  const playNext = useCallback(
    (song) => {
      setQueue((prev) => {
        if (prev.length === 0 || currentIndex < 0) {
          setCurrentIndex(0);
          return [song];
        }
        const next = [...prev];
        next.splice(currentIndex + 1, 0, song);
        return next;
      });
    },
    [currentIndex]
  );

  const removeFromQueue = useCallback(
    (idx) => {
      setQueue((prev) => prev.filter((_, i) => i !== idx));
      if (idx < currentIndex) {
        setCurrentIndex((i) => i - 1);
      } else if (idx === currentIndex) {
        setCurrentIndex((i) => Math.max(0, i - 1));
      }
    },
    [currentIndex]
  );

  return (
    <PlayerContext.Provider
      value={{
        currentSong,
        queue,
        currentIndex,
        isPlaying,
        progress,
        duration,
        volume,
        audioError,
        isShuffle,
        repeatMode,
        sessionEndsAt,
        analyserRef,
        playSong,
        startTimedSession,
        togglePlay,
        nextSong,
        prevSong,
        seek,
        setVolume,
        toggleShuffle,
        cycleRepeat,
        playFromQueue,
        addToQueue,
        playNext,
        removeFromQueue,
        clearError: () => setAudioError(null),
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export const usePlayer = () => useContext(PlayerContext);
