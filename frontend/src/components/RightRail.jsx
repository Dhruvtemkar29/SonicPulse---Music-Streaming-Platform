import { useNavigate } from 'react-router-dom';
import { LogIn, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ARTIST_AVATARS = [
  {
    name: 'Luna Echo',
    img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
  },
  {
    name: 'Kaito Beats',
    img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
  },
  {
    name: 'The Voltages',
    img: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=120&q=80',
  },
  {
    name: 'Clara Vance',
    img: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=120&q=80',
  },
  {
    name: 'J-Flow',
    img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
  },
];

export default function RightRail({ onOpenAuth }) {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  return (
    <aside className="hidden xl:fixed xl:top-3 xl:bottom-3 xl:right-3 xl:z-30 xl:flex xl:w-20 xl:flex-col xl:items-center xl:justify-between rounded-3xl bg-white/60 dark:bg-zinc-900/50 backdrop-blur-2xl border border-white/50 dark:border-white/10 shadow-2xl shadow-black/10 dark:shadow-black/50 py-5 px-2 transition-colors duration-300">
      {/* Top User Avatar */}
      <button
        type="button"
        onClick={() => navigate('/profile')}
        title={user?.name || 'Profile'}
        className="relative group"
      >
        <img
          src={
            user?.avatar ||
            'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80'
          }
          alt={user?.name || 'User'}
          className="h-11 w-11 rounded-full object-cover ring-2 ring-sky-400/60 group-hover:scale-105 transition-transform"
        />
        <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-sky-400 ring-2 ring-white dark:ring-zinc-900" />
      </button>

      {/* Artists Rail */}
      <div className="flex flex-col items-center gap-3">
        <Users className="h-4 w-4 text-zinc-400 mb-1" />
        {ARTIST_AVATARS.map((a) => (
          <button
            key={a.name}
            type="button"
            onClick={() => navigate('/artists')}
            title={a.name}
            className="relative group"
          >
            <img
              src={a.img}
              alt={a.name}
              className="h-10 w-10 rounded-full object-cover ring-1 ring-white/40 dark:ring-white/10 group-hover:ring-sky-400 group-hover:scale-110 transition-all"
            />
          </button>
        ))}
      </div>

      {/* Bottom Auth Trigger */}
      <button
        type="button"
        onClick={token ? () => navigate('/profile') : onOpenAuth}
        title={token ? 'Account' : 'Sign In'}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-sky-500 hover:text-white dark:hover:bg-sky-400 dark:hover:text-black transition-all"
      >
        <LogIn className="h-4 w-4" />
      </button>
    </aside>
  );
}
