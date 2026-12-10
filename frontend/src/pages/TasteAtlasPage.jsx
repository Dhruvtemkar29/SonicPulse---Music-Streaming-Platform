import { useEffect, useMemo, useState } from 'react';
import { Compass, Disc3, Headphones, MapPin } from 'lucide-react';
import { getHistory } from '../services/api';
import { usePlayer } from '../context/PlayerContext';

const GENRES = ['Pop', 'Rock', 'Lo-fi', 'Classical', 'Hip-Hop'];
const MOODS = ['Happy', 'Relaxed', 'Energetic', 'Sad'];
const PALETTE = ['#0e7490', '#db5a35', '#45836e', '#6878a5', '#ad7442'];

export default function TasteAtlasPage({ onNotify }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const { playSong } = usePlayer();

  useEffect(() => {
    getHistory({ limit: 200 })
      .then((response) => setHistory(response.data || []))
      .catch(() => onNotify('error', 'Could not map your listening history.'))
      .finally(() => setLoading(false));
  }, [onNotify]);

  const atlas = useMemo(() => {
    const counts = Object.fromEntries(GENRES.map((genre) => [genre, Object.fromEntries(MOODS.map((mood) => [mood, 0]))]));
    const genreTotals = Object.fromEntries(GENRES.map((genre) => [genre, 0]));
    const artistTotals = {};
    history.forEach((entry) => {
      const song = entry.songId;
      if (!song) return;
      if (counts[song.genre]?.[song.mood] !== undefined) counts[song.genre][song.mood] += 1;
      if (genreTotals[song.genre] !== undefined) genreTotals[song.genre] += 1;
      artistTotals[song.artist] = (artistTotals[song.artist] || 0) + 1;
    });
    return {
      counts,
      genreTotals,
      artists: Object.entries(artistTotals).sort((a, b) => b[1] - a[1]).slice(0, 5),
    };
  }, [history]);

  const maxCount = Math.max(1, ...Object.values(atlas.counts).flatMap(Object.values));
  const playCell = (genre, mood) => {
    const song = history.find((entry) => entry.songId?.genre === genre && entry.songId?.mood === mood)?.songId;
    if (song) playSong(song, history.map((entry) => entry.songId).filter(Boolean));
  };

  if (loading) return <div className="h-72 animate-pulse bg-zinc-100 dark:bg-zinc-900" />;

  return (
    <div className="space-y-8">
      <header>
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400"><Compass className="h-4 w-4" /> Your listening, mapped</span>
        <h1 className="mt-2 text-3xl font-extrabold text-zinc-900 dark:text-white">Taste Atlas</h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">A map of the moods and genres you’ve actually spent time with. Select a populated point to return to a track.</p>
      </header>

      {history.length === 0 ? (
        <div className="border-y border-dashed border-zinc-300 py-12 text-center dark:border-zinc-700">
          <Headphones className="mx-auto h-8 w-8 text-zinc-400" />
          <p className="mt-3 font-semibold text-zinc-700 dark:text-zinc-200">Your map is waiting for its first listen.</p>
        </div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(240px,0.8fr)]">
          <section aria-label="Listening map by genre and mood" className="overflow-x-auto border-y border-zinc-200 py-5 dark:border-zinc-800">
            <div className="min-w-[590px]">
              <div className="grid grid-cols-[110px_repeat(4,minmax(80px,1fr))] items-end gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-800">
                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Genre / mood</span>
                {MOODS.map((mood) => <span key={mood} className="text-xs font-bold text-zinc-600 dark:text-zinc-300">{mood}</span>)}
              </div>
              {GENRES.map((genre, index) => (
                <div key={genre} className="grid min-h-20 grid-cols-[110px_repeat(4,minmax(80px,1fr))] items-center gap-2 border-b border-zinc-100 dark:border-zinc-900">
                  <div className="flex items-center gap-2 text-xs font-bold text-zinc-800 dark:text-zinc-200"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: PALETTE[index] }} />{genre}</div>
                  {MOODS.map((mood) => {
                    const count = atlas.counts[genre][mood];
                    const size = count ? 20 + Math.round((count / maxCount) * 28) : 10;
                    return (
                      <button key={mood} type="button" disabled={!count} title={count ? `${count} ${genre} ${mood.toLowerCase()} listen(s). Play a matching track.` : `No ${genre} ${mood.toLowerCase()} listens yet`} onClick={() => playCell(genre, mood)} className="flex h-16 items-center justify-center disabled:cursor-default">
                        <span className={`flex items-center justify-center rounded-full text-[10px] font-bold transition-transform ${count ? 'text-white shadow-sm hover:scale-110' : 'border border-dashed border-zinc-300 text-transparent dark:border-zinc-700'}`} style={{ width: size, height: size, backgroundColor: count ? PALETTE[index] : 'transparent' }}>{count || ''}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
              <p className="mt-3 text-[11px] text-zinc-500">Larger points mean more plays in that combination.</p>
            </div>
          </section>

          <aside className="space-y-8">
            <section>
              <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-500"><Disc3 className="h-4 w-4" /> Your regions</h2>
              <div className="mt-4 space-y-4">
                {GENRES.filter((genre) => atlas.genreTotals[genre]).sort((a, b) => atlas.genreTotals[b] - atlas.genreTotals[a]).map((genre, index) => (
                  <div key={genre}>
                    <div className="flex justify-between text-sm"><span className="font-semibold text-zinc-800 dark:text-zinc-200">{genre}</span><span className="text-zinc-500">{atlas.genreTotals[genre]} plays</span></div>
                    <div className="mt-1.5 h-1.5 bg-zinc-100 dark:bg-zinc-800"><div className="h-full" style={{ width: `${Math.max(4, atlas.genreTotals[genre] / history.length * 100)}%`, backgroundColor: PALETTE[GENRES.indexOf(genre)] }} /></div>
                    {index === 0 && <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400"><MapPin className="h-3 w-3" /> Most visited</span>}
                  </div>
                ))}
              </div>
            </section>
            <section>
              <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-500">Artists you return to</h2>
              <ol className="mt-3 divide-y divide-zinc-100 dark:divide-zinc-800">
                {atlas.artists.map(([artist, count], index) => <li key={artist} className="flex items-center justify-between py-2.5"><span className="flex items-center gap-3 text-sm font-semibold text-zinc-800 dark:text-zinc-200"><span className="font-mono text-xs text-zinc-400">0{index + 1}</span>{artist}</span><span className="text-xs text-zinc-500">{count} plays</span></li>)}
              </ol>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}