import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  Search,
  Sparkles,
  ListMusic,
  BarChart3,
  Library,
  Disc3,
  X,
  Plus,
  Mic2,
  User,
  ChevronLeft,
  ChevronRight,
  Waves,
  Compass,
  Radio,
  BookmarkPlus,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/discover', label: 'Discover', icon: Sparkles },
  { to: '/sessions', label: 'Scene Sessions', icon: Waves },
  { to: '/atlas', label: 'Taste Atlas', icon: Compass },
  { to: '/rooms', label: 'Listening Rooms', icon: Radio },
  { to: '/moments', label: 'Moments', icon: BookmarkPlus },
  { to: '/playlists', label: 'Playlists', icon: ListMusic },
  { to: '/artists', label: 'Artists', icon: Mic2 },
  { to: '/stats', label: 'Stats', icon: BarChart3 },
  { to: '/library', label: 'Library', icon: Library },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function Sidebar({ mobileOpen, onClose, collapsed, onToggleCollapse }) {
  const navigate = useNavigate();

  const desktopRail = (
    <div
      className={`flex h-full flex-col justify-between rounded-3xl bg-white/60 dark:bg-zinc-900/50 backdrop-blur-2xl border border-white/50 dark:border-white/10 shadow-2xl shadow-black/10 dark:shadow-black/50 py-5 transition-all duration-300 ${
        collapsed ? 'items-center px-2' : 'px-4'
      }`}
    >
      <div className={`flex flex-col gap-6 ${collapsed ? 'items-center' : ''}`}>
        {/* Brand + Collapse Toggle */}
        <div className={`flex items-center ${collapsed ? 'flex-col gap-3' : 'justify-between px-1'}`}>
          <NavLink
            to="/"
            title="SonicPulse"
            className="flex items-center gap-3 group"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-sky-600 text-black shadow-lg shadow-sky-500/25 transition-transform group-hover:scale-105">
              <Disc3 className="h-6 w-6" />
            </div>
            {!collapsed && (
              <div>
                <span className="text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white">
                  SonicPulse
                </span>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-sky-600 dark:text-sky-400">
                  Studio
                </p>
              </div>
            )}
          </NavLink>

          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-200 dark:border-zinc-700 bg-white/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:border-sky-400 hover:text-sky-500 transition-colors"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Nav */}
        <nav className={`flex flex-col gap-1.5 ${collapsed ? 'items-center' : ''}`}>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              title={label}
              className={({ isActive }) =>
                `flex items-center rounded-2xl transition-all duration-200 ${
                  collapsed ? 'h-11 w-11 justify-center' : 'gap-3 px-3.5 py-2.5 text-sm font-semibold'
                } ${
                  isActive
                    ? 'bg-sky-500 text-white dark:bg-sky-400 dark:text-black shadow-md shadow-sky-500/25'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-sky-50 dark:hover:bg-zinc-800/70 hover:text-sky-600 dark:hover:text-sky-400'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bottom + Quick Create Playlist */}
      <button
        type="button"
        onClick={() => navigate('/playlists')}
        title="Create Playlist"
        className={`flex items-center justify-center rounded-2xl bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-400/30 hover:bg-sky-500 hover:text-white dark:hover:bg-sky-400 dark:hover:text-black transition-all ${
          collapsed ? 'h-11 w-11' : 'gap-2 py-2.5 px-4 text-xs font-bold'
        }`}
      >
        <Plus className="h-5 w-5 shrink-0" />
        {!collapsed && <span>New Playlist</span>}
      </button>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:fixed lg:top-3 lg:bottom-3 lg:left-3 lg:z-30 lg:block transition-all duration-300 ${
          collapsed ? 'lg:w-20' : 'lg:w-64'
        }`}
      >
        {desktopRail}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
          <div className="relative z-10 flex h-full w-64 flex-col justify-between bg-white/90 dark:bg-zinc-900/95 backdrop-blur-2xl p-5 border-r border-white/20">
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="text-lg font-extrabold text-zinc-900 dark:text-white">
                  SonicPulse
                </span>
                <button
                  onClick={onClose}
                  className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="space-y-1.5">
                {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={to === '/'}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                        isActive
                          ? 'bg-sky-500 text-white dark:bg-sky-400 dark:text-black'
                          : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
