import { useEffect, useRef, useState } from 'react';
import { Copy, Headphones, Link2, Pause, Play, Plus, Radio, Users, Vote } from 'lucide-react';
import { addRoomSong, createRoom, getRoom, getSongs, joinRoom, updateRoomPlayback, voteRoomSong } from '../services/api';
import { usePlayer } from '../context/PlayerContext';

export default function ListeningRoomsPage({ onNotify }) {
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [roomName, setRoomName] = useState('After hours');
  const [roomCode, setRoomCode] = useState('');
  const [room, setRoom] = useState(null);
  const [songs, setSongs] = useState([]);
  const [selectedSong, setSelectedSong] = useState('');
  const [busy, setBusy] = useState(false);
  const playerRef = useRef(null);
  const { currentSong, isPlaying, progress, playSong, togglePlay, seek } = usePlayer();

  useEffect(() => {
    playerRef.current = { currentSong, isPlaying, progress, playSong, togglePlay, seek };
  }, [currentSong, isPlaying, progress, playSong, togglePlay, seek]);

  useEffect(() => {
    getSongs().then((response) => setSongs(response.data || [])).catch(() => onNotify('error', 'Could not load tracks for your room.'));
  }, [onNotify]);

  useEffect(() => {
    if (!roomCode) return undefined;
    let active = true;
    const pollRoom = async () => {
      try {
        const response = await getRoom(roomCode);
        if (!active) return;
        const nextRoom = response.data;
        setRoom(nextRoom);
        const sharedSong = nextRoom.currentSong;
        if (!sharedSong) return;

        const player = playerRef.current;
        const sharedQueue = nextRoom.queue.map((item) => item.songId).filter(Boolean);
        const expectedPosition = nextRoom.positionSeconds + (nextRoom.isPlaying ? Math.max(0, Date.now() - new Date(nextRoom.positionUpdatedAt).getTime()) / 1000 : 0);
        if (player.currentSong?._id !== sharedSong._id) {
          player.playSong(sharedSong, sharedQueue.length ? sharedQueue : [sharedSong]);
          window.setTimeout(() => playerRef.current?.seek(expectedPosition), 350);
        } else {
          if (nextRoom.isPlaying !== player.isPlaying) player.togglePlay();
          if (nextRoom.isPlaying && Math.abs(player.progress - expectedPosition) > 5) player.seek(expectedPosition);
        }
      } catch {
        if (active) onNotify('error', 'Room connection lost. Retrying…');
      }
    };
    pollRoom();
    const interval = window.setInterval(pollRoom, 2500);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [roomCode, onNotify]);

  const activateRoom = (data) => {
    setRoom(data);
    setRoomCode(data.roomCode);
    setRoomCodeInput(data.roomCode);
  };

  const handleCreate = async () => {
    setBusy(true);
    try {
      const response = await createRoom({ name: roomName });
      activateRoom(response.data);
      onNotify('success', `Room created. Share code ${response.data.roomCode}.`);
    } catch (error) {
      onNotify('error', error.response?.data?.message || 'Could not create room. Sign in and try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleJoin = async (event) => {
    event.preventDefault();
    const code = roomCodeInput.trim().toUpperCase();
    if (!code) return;
    setBusy(true);
    try {
      const response = await joinRoom(code);
      activateRoom(response.data);
      onNotify('success', `Joined ${response.data.name}.`);
    } catch (error) {
      onNotify('error', error.response?.data?.message || 'Could not join that room.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddSong = async () => {
    if (!selectedSong || !roomCode) return;
    try {
      const response = await addRoomSong(roomCode, selectedSong);
      setRoom(response.data);
      onNotify('success', 'Track added to the shared queue.');
    } catch (error) {
      onNotify('error', error.response?.data?.message || 'Could not add that track.');
    }
  };

  const handleVote = async (songId) => {
    try {
      const response = await voteRoomSong(roomCode, songId);
      setRoom(response.data);
    } catch {
      onNotify('error', 'Could not update your vote.');
    }
  };

  const startSharedPlayback = async (song) => {
    const queue = room.queue.map((item) => item.songId).filter(Boolean);
    playSong(song, queue);
    try {
      const response = await updateRoomPlayback(roomCode, { songId: song._id, isPlaying: true, positionSeconds: 0 });
      setRoom(response.data);
    } catch {
      onNotify('error', 'Track started locally, but room playback did not sync.');
    }
  };

  const toggleSharedPlayback = async () => {
    const nextPlaying = !isPlaying;
    togglePlay();
    try {
      const response = await updateRoomPlayback(roomCode, { songId: currentSong?._id, isPlaying: nextPlaying, positionSeconds: progress });
      setRoom(response.data);
    } catch {
      onNotify('error', 'Could not sync playback controls.');
    }
  };

  const sortedQueue = [...(room?.queue || [])].sort((a, b) => b.votes.length - a.votes.length);

  return (
    <div className="space-y-8">
      <header>
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-700 dark:text-cyan-400"><Radio className="h-4 w-4" /> In sync, together</span>
        <h1 className="mt-2 text-3xl font-extrabold text-zinc-900 dark:text-white">Listening Rooms</h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">Start a room, invite someone with its code, and build a queue together. Votes shape what rises next; playback follows across room members.</p>
      </header>

      {!room ? (
        <div className="grid gap-8 border-y border-zinc-200 py-7 dark:border-zinc-800 md:grid-cols-2">
          <section>
            <h2 className="flex items-center gap-2 font-bold text-zinc-900 dark:text-white"><Users className="h-4 w-4 text-cyan-600" /> Start a room</h2>
            <label className="mt-4 block text-xs font-semibold text-zinc-500">ROOM NAME<input value={roomName} onChange={(event) => setRoomName(event.target.value)} maxLength={60} className="mt-2 h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white" /></label>
            <button type="button" disabled={busy} onClick={handleCreate} className="mt-3 inline-flex h-10 items-center gap-2 rounded-md bg-cyan-700 px-4 text-sm font-bold text-white hover:bg-cyan-600 disabled:opacity-50 dark:bg-cyan-500 dark:text-zinc-950"><Plus className="h-4 w-4" /> Create room</button>
          </section>
          <form onSubmit={handleJoin}>
            <h2 className="flex items-center gap-2 font-bold text-zinc-900 dark:text-white"><Link2 className="h-4 w-4 text-cyan-600" /> Join with a code</h2>
            <label className="mt-4 block text-xs font-semibold text-zinc-500">ROOM CODE<input value={roomCodeInput} onChange={(event) => setRoomCodeInput(event.target.value.toUpperCase())} maxLength={8} required placeholder="e.g. A3F91C" className="mt-2 h-10 w-full rounded-md border border-zinc-300 bg-white px-3 font-mono text-sm uppercase tracking-widest text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white" /></label>
            <button type="submit" disabled={busy} className="mt-3 inline-flex h-10 items-center gap-2 rounded-md border border-zinc-300 px-4 text-sm font-bold text-zinc-800 hover:border-cyan-500 dark:border-zinc-700 dark:text-zinc-200"><Headphones className="h-4 w-4" /> Join room</button>
          </form>
        </div>
      ) : (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-y border-zinc-200 py-4 dark:border-zinc-800">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-cyan-700 dark:text-cyan-400">Live room</p>
              <h2 className="mt-1 text-xl font-bold text-zinc-900 dark:text-white">{room.name}</h2>
              <p className="mt-1 text-xs text-zinc-500">{room.participants.length} listener{room.participants.length === 1 ? '' : 's'} · updates every few seconds</p>
            </div>
            <div className="flex items-center gap-2 rounded-md border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900">
              <span className="font-mono text-lg font-bold tracking-widest text-zinc-900 dark:text-white">{room.roomCode}</span>
              <button type="button" title="Copy room code" aria-label="Copy room code" onClick={() => navigator.clipboard?.writeText(room.roomCode)} className="rounded p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"><Copy className="h-4 w-4" /></button>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <select value={selectedSong} onChange={(event) => setSelectedSong(event.target.value)} className="h-10 min-w-0 flex-1 rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
              <option value="">Choose a track to add</option>
              {songs.map((song) => <option key={song._id} value={song._id}>{song.title} · {song.artist}</option>)}
            </select>
            <button type="button" onClick={handleAddSong} disabled={!selectedSong} className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-cyan-700 px-4 text-sm font-bold text-white hover:bg-cyan-600 disabled:opacity-50 dark:bg-cyan-500 dark:text-zinc-950"><Plus className="h-4 w-4" /> Add to queue</button>
            <button type="button" onClick={toggleSharedPlayback} disabled={!currentSong} className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-zinc-300 px-4 text-sm font-bold text-zinc-800 hover:border-cyan-500 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-200">{isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}{isPlaying ? 'Pause for room' : 'Resume room'}</button>
          </div>

          {currentSong && <p className="text-xs text-zinc-500">Playing together: <span className="font-semibold text-zinc-800 dark:text-zinc-200">{currentSong.title}</span></p>}
          <div className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {sortedQueue.length ? sortedQueue.map((item, index) => {
              const song = item.songId;
              if (!song) return null;
              return (
                <article key={song._id} className="flex items-center gap-3 py-3">
                  <span className="w-6 text-center font-mono text-xs text-zinc-400">{String(index + 1).padStart(2, '0')}</span>
                  <img src={song.coverUrl} alt="" className="h-10 w-10 rounded object-cover" />
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-zinc-900 dark:text-white">{song.title}</p><p className="truncate text-xs text-zinc-500">{song.artist}</p></div>
                  <button type="button" onClick={() => handleVote(song._id)} title="Vote for track" className="inline-flex items-center gap-1.5 rounded px-2 py-1.5 text-xs font-semibold text-zinc-500 hover:bg-cyan-50 hover:text-cyan-700 dark:hover:bg-cyan-950/40 dark:hover:text-cyan-300"><Vote className="h-4 w-4" />{item.votes.length}</button>
                  <button type="button" onClick={() => startSharedPlayback(song)} title="Play for everyone" className="rounded p-2 text-zinc-500 hover:bg-zinc-100 hover:text-cyan-700 dark:hover:bg-zinc-800"><Play className="h-4 w-4" /></button>
                </article>
              );
            }) : <p className="py-8 text-center text-sm text-zinc-500">The queue is open. Add a track to get started.</p>}
          </div>
          <button type="button" onClick={() => { setRoom(null); setRoomCode(''); }} className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-white">Leave room</button>
        </section>
      )}
    </div>
  );
}