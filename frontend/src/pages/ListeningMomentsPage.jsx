import { useEffect, useState } from 'react';
import { BookmarkPlus, CalendarDays, Headphones, Trash2 } from 'lucide-react';
import { createMoment, deleteMoment, getMoments, getSongs } from '../services/api';
import { usePlayer } from '../context/PlayerContext';

export default function ListeningMomentsPage({ onNotify }) {
  const [moments, setMoments] = useState([]);
  const [songs, setSongs] = useState([]);
  const [songId, setSongId] = useState('');
  const [note, setNote] = useState('');
  const [mood, setMood] = useState('');
  const [saving, setSaving] = useState(false);
  const { currentSong } = usePlayer();
  const selectedSongId = songId || currentSong?._id || '';

  useEffect(() => {
    Promise.all([getMoments(), getSongs()])
      .then(([momentResponse, songResponse]) => {
        setMoments(momentResponse.data || []);
        setSongs(songResponse.data || []);
      })
      .catch(() => onNotify('error', 'Could not load your listening moments.'));
  }, [onNotify]);

  const saveMoment = async (event) => {
    event.preventDefault();
    if (!selectedSongId || !note.trim()) return;
    setSaving(true);
    try {
      const response = await createMoment({ songId: selectedSongId, note: note.trim(), mood: mood.trim() });
      setMoments((previous) => [response.data, ...previous]);
      setNote('');
      setMood('');
      onNotify('success', 'Listening moment saved.');
    } catch (error) {
      onNotify('error', error.response?.data?.message || 'Could not save this moment.');
    } finally {
      setSaving(false);
    }
  };

  const removeMoment = async (id) => {
    try {
      await deleteMoment(id);
      setMoments((previous) => previous.filter((moment) => moment._id !== id));
      onNotify('success', 'Moment removed.');
    } catch {
      onNotify('error', 'Could not remove this moment.');
    }
  };

  return (
    <div className="space-y-8">
      <header>
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-rose-700 dark:text-rose-400"><Headphones className="h-4 w-4" /> A soundtrack to your life</span>
        <h1 className="mt-2 text-3xl font-extrabold text-zinc-900 dark:text-white">Listening Moments</h1>
        <p className="mt-2 max-w-xl text-sm text-zinc-600 dark:text-zinc-400">Keep the story attached to the song. Save a thought, a mood, or the moment you want to remember.</p>
      </header>

      <form onSubmit={saveMoment} className="grid gap-4 border-y border-zinc-200 py-5 dark:border-zinc-800 md:grid-cols-[1fr_1fr_2fr_auto] md:items-end">
        <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500">
          Track
          <select value={selectedSongId} onChange={(event) => setSongId(event.target.value)} required className="mt-2 block h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm font-medium normal-case text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
            <option value="">Choose a track</option>
            {songs.map((song) => <option key={song._id} value={song._id}>{song.title} · {song.artist}</option>)}
          </select>
        </label>
        <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500">
          Mood (optional)
          <input value={mood} onChange={(event) => setMood(event.target.value)} maxLength={40} placeholder="e.g. hopeful" className="mt-2 block h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm font-medium normal-case text-zinc-800 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200" />
        </label>
        <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500">
          The moment
          <input value={note} onChange={(event) => setNote(event.target.value)} maxLength={500} required placeholder="What do you want to remember?" className="mt-2 block h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm font-medium normal-case text-zinc-800 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200" />
        </label>
        <button type="submit" disabled={saving || !songs.length} className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-rose-700 px-4 text-sm font-bold text-white transition-colors hover:bg-rose-600 disabled:opacity-50 dark:bg-rose-500 dark:text-zinc-950">
          <BookmarkPlus className="h-4 w-4" /> Save
        </button>
      </form>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-500">Your saved moments</h2>
          <span className="text-xs tabular-nums text-zinc-500">{moments.length}</span>
        </div>
        {moments.length === 0 ? (
          <div className="border-y border-dashed border-zinc-300 py-10 text-center text-sm text-zinc-500 dark:border-zinc-700">Nothing saved yet. Start with the song that’s playing now.</div>
        ) : (
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {moments.map((moment) => (
              <article key={moment._id} className="flex gap-4 py-4">
                <img src={moment.songId?.coverUrl} alt="" className="h-14 w-14 shrink-0 rounded-md object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <h3 className="font-bold text-zinc-900 dark:text-white">{moment.songId?.title || 'Removed track'}</h3>
                    <span className="text-xs text-zinc-500">{moment.songId?.artist}</span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">“{moment.note}”</p>
                  <div className="mt-2 flex items-center gap-3 text-[11px] text-zinc-500">
                    <span className="inline-flex items-center gap-1"><CalendarDays className="h-3 w-3" />{new Date(moment.createdAt).toLocaleDateString()}</span>
                    {moment.mood && <span className="border-l border-zinc-300 pl-3 dark:border-zinc-700">{moment.mood}</span>}
                  </div>
                </div>
                <button type="button" title="Delete moment" aria-label="Delete moment" onClick={() => removeMoment(moment._id)} className="self-start rounded p-2 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30"><Trash2 className="h-4 w-4" /></button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}