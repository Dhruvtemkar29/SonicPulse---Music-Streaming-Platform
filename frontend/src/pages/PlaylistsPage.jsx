import { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Pencil,
  Play,
  Search,
  Loader2,
  Music2,
  Check,
  X,
} from 'lucide-react';
import {
  getPlaylists,
  createPlaylist,
  updatePlaylist,
  deletePlaylist,
  getSongs,
  saveToLibrary,
} from '../services/api';
import { usePlayer } from '../context/PlayerContext';

const CATEGORIES = ['All', 'Focus', 'Workout', 'Chill', 'Party', 'Favorites'];

export default function PlaylistsPage({ onNotify }) {
  const [playlists, setPlaylists] = useState([]);
  const [allSongs, setAllSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('newest');

  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Chill');
  const [newDesc, setNewDesc] = useState('');
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  const [selectedPlaylistId, setSelectedPlaylistId] = useState(null);
  const [songToAdd, setSongToAdd] = useState('');

  const { playSong } = usePlayer();

  const loadData = async () => {
    setLoading(true);
    try {
      const [plRes, songsRes] = await Promise.all([
        getPlaylists({ search, category, sort }),
        getSongs(),
      ]);
      const list = plRes.data || [];
      setPlaylists(list);
      setAllSongs(songsRes.data || []);
      if (!selectedPlaylistId && list.length > 0) {
        setSelectedPlaylistId(list[0]._id);
      }
    } catch {
      onNotify('error', 'Failed to load playlists.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search, category, sort]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newName.trim()) {
      onNotify('error', 'Playlist name is required.');
      return;
    }
    setCreating(true);
    try {
      const res = await createPlaylist({
        name: newName,
        category: newCategory,
        description: newDesc,
      });
      setPlaylists((prev) => [res.data, ...prev]);
      setSelectedPlaylistId(res.data._id);
      setNewName('');
      setNewDesc('');
      onNotify('success', `Created playlist "${res.data.name}".`);
    } catch (err) {
      onNotify('error', err.response?.data?.message || 'Failed to create playlist.');
    } finally {
      setCreating(false);
    }
  };

  const handleRename = async (id) => {
    if (!editName.trim()) {
      onNotify('error', 'Playlist name cannot be empty.');
      return;
    }
    try {
      const res = await updatePlaylist(id, { name: editName });
      setPlaylists((prev) => prev.map((p) => (p._id === id ? res.data : p)));
      setEditingId(null);
      onNotify('success', 'Playlist renamed.');
    } catch (err) {
      onNotify('error', err.response?.data?.message || 'Failed to rename playlist.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deletePlaylist(id);
      setPlaylists((prev) => prev.filter((p) => p._id !== id));
      if (selectedPlaylistId === id) setSelectedPlaylistId(null);
      onNotify('success', 'Playlist deleted.');
    } catch {
      onNotify('error', 'Failed to delete playlist.');
    }
  };

  const handleAddSong = async () => {
    if (!selectedPlaylistId || !songToAdd) return;
    try {
      const res = await updatePlaylist(selectedPlaylistId, { addSongId: songToAdd });
      setPlaylists((prev) => prev.map((p) => (p._id === selectedPlaylistId ? res.data : p)));
      setSongToAdd('');
      onNotify('success', 'Song added to playlist.');
    } catch (err) {
      onNotify('error', err.response?.data?.message || 'Could not add song.');
    }
  };

  const handleRemoveSong = async (playlistId, songId) => {
    try {
      const res = await updatePlaylist(playlistId, { removeSongId: songId });
      setPlaylists((prev) => prev.map((p) => (p._id === playlistId ? res.data : p)));
      onNotify('success', 'Song removed from playlist.');
    } catch {
      onNotify('error', 'Failed to remove song.');
    }
  };

  const handleSavePlaylist = async (pl) => {
    try {
      await saveToLibrary({ itemType: 'playlist', playlistId: pl._id });
      onNotify('success', `Saved "${pl.name}" to Library.`);
    } catch (err) {
      onNotify('error', err.response?.data?.message || 'Already in Library.');
    }
  };

  const selectedPlaylist = playlists.find((p) => p._id === selectedPlaylistId);

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-lime-400">
          Collections
        </span>
        <h1 className="mt-1 text-2xl font-extrabold text-zinc-900 dark:text-white sm:text-4xl">
          Playlists
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Create, organize by category, and manage tracks with duplicate protection.
        </p>
      </div>

      {/* Create Playlist Form */}
      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#121217] p-4 shadow-sm sm:grid-cols-12"
      >
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New playlist name..."
          className="sm:col-span-4 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:border-violet-500 dark:focus:border-lime-400 focus:outline-none"
        />
        <select
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          className="sm:col-span-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-3 py-2.5 text-sm text-zinc-900 dark:text-white focus:outline-none"
        >
          {CATEGORIES.filter((c) => c !== 'All').map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={newDesc}
          onChange={(e) => setNewDesc(e.target.value)}
          placeholder="Short description (optional)"
          className="sm:col-span-4 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={creating}
          className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-zinc-900 dark:bg-lime-400 px-4 py-2.5 text-sm font-bold text-lime-400 dark:text-zinc-950 hover:opacity-90 disabled:opacity-50"
        >
          {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Create
        </button>
      </form>

      {/* Search, Category Filter & Sort */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search playlists..."
            className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121217] pl-10 pr-3 py-2 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                category === c
                  ? 'bg-zinc-900 dark:bg-lime-400 text-lime-400 dark:text-zinc-950'
                  : 'bg-white dark:bg-[#121217] text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              {c}
            </button>
          ))}

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#121217] px-3 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-200 focus:outline-none"
          >
            <option value="newest">Newest</option>
            <option value="name">Name (A-Z)</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>
      </div>

      {/* Playlists Grid + Detail Panel */}
      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-violet-600 dark:text-lime-400" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            {playlists.length === 0 ? (
              <p className="text-sm text-zinc-500">No playlists match your filter.</p>
            ) : (
              playlists.map((pl) => (
                <div
                  key={pl._id}
                  onClick={() => setSelectedPlaylistId(pl._id)}
                  className={`cursor-pointer rounded-2xl border p-4 transition-all ${
                    selectedPlaylistId === pl._id
                      ? 'border-violet-500 dark:border-lime-400/60 bg-violet-50/70 dark:bg-lime-400/10 shadow-sm'
                      : 'border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#121217] hover:border-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      {editingId === pl._id ? (
                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1 text-sm text-zinc-900 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={() => handleRename(pl._id)}
                            className="rounded-lg bg-lime-400 p-1.5 text-zinc-950"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-lg bg-zinc-200 dark:bg-zinc-800 p-1.5 text-zinc-700 dark:text-zinc-300"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <h3 className="truncate text-base font-bold text-zinc-900 dark:text-white">
                          {pl.name}
                        </h3>
                      )}
                      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        {pl.category} • {pl.songs?.length || 0} songs
                      </p>
                    </div>

                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => handleSavePlaylist(pl)}
                        className="rounded-lg p-1.5 text-xs font-semibold text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-violet-600 dark:hover:text-lime-400"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(pl._id);
                          setEditName(pl.name);
                        }}
                        className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white"
                        aria-label="Rename playlist"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(pl._id)}
                        className="rounded-lg p-1.5 text-zinc-500 hover:bg-rose-500/10 hover:text-rose-500"
                        aria-label="Delete playlist"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Right: Selected Playlist Detail */}
          <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-[#121217] p-5 shadow-sm lg:col-span-7">
            {selectedPlaylist ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={selectedPlaylist.coverUrl}
                      alt={selectedPlaylist.name}
                      className="h-16 w-16 rounded-2xl object-cover shadow-md"
                    />
                    <div>
                      <h2 className="text-xl font-extrabold text-zinc-900 dark:text-white">
                        {selectedPlaylist.name}
                      </h2>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {selectedPlaylist.description}
                      </p>
                    </div>
                  </div>
                  {selectedPlaylist.songs?.length > 0 && (
                    <button
                      type="button"
                      onClick={() => playSong(selectedPlaylist.songs[0], selectedPlaylist.songs)}
                      className="inline-flex items-center gap-2 rounded-full bg-zinc-900 dark:bg-lime-400 px-5 py-2 text-xs font-bold text-lime-400 dark:text-zinc-950 hover:scale-105 transition-transform"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      Play All
                    </button>
                  )}
                </div>

                {/* Add Song */}
                <div className="flex gap-2">
                  <select
                    value={songToAdd}
                    onChange={(e) => setSongToAdd(e.target.value)}
                    className="flex-1 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-sm text-zinc-900 dark:text-white focus:outline-none"
                  >
                    <option value="">Select a song to add...</option>
                    {allSongs.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.title} — {s.artist}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddSong}
                    disabled={!songToAdd}
                    className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-bold text-white hover:bg-violet-500 disabled:opacity-40"
                  >
                    Add Song
                  </button>
                </div>

                {/* Songs List */}
                {selectedPlaylist.songs?.length === 0 ? (
                  <div className="py-10 text-center text-sm text-zinc-500">
                    <Music2 className="mx-auto h-8 w-8 mb-2 opacity-50" />
                    No songs in this playlist yet.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedPlaylist.songs.map((song) => (
                      <div
                        key={song._id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-zinc-100 dark:border-zinc-800/70 bg-zinc-50 dark:bg-zinc-950/60 p-2.5"
                      >
                        <button
                          type="button"
                          onClick={() => playSong(song, selectedPlaylist.songs)}
                          className="flex flex-1 items-center gap-3 text-left min-w-0"
                        >
                          <img
                            src={song.coverUrl}
                            alt={song.title}
                            className="h-10 w-10 rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-zinc-900 dark:text-white">
                              {song.title}
                            </p>
                            <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                              {song.artist}
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveSong(selectedPlaylist._id, song._id)}
                          className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-500"
                          aria-label="Remove song"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-zinc-500">Select a playlist to view and manage its songs.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
