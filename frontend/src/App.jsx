import { useState, useCallback, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Menu, Disc3, Sun, Moon, Search } from 'lucide-react';
import { PlayerProvider, usePlayer } from './context/PlayerContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import PlayerBar from './components/PlayerBar';
import Toast from './components/Toast';
import AuthModal from './components/AuthModal';
import CommandPalette from './components/CommandPalette';
import SplashScreen from './components/SplashScreen';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import DiscoverPage from './pages/DiscoverPage';
import PlaylistsPage from './pages/PlaylistsPage';
import StatsPage from './pages/StatsPage';
import LibraryPage from './pages/LibraryPage';
import ArtistsPage from './pages/ArtistsPage';
import ProfilePage from './pages/ProfilePage';
import SceneSessionsPage from './pages/SceneSessionsPage';
import TasteAtlasPage from './pages/TasteAtlasPage';
import ListeningRoomsPage from './pages/ListeningRoomsPage';
import ListeningMomentsPage from './pages/ListeningMomentsPage';

function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [notification, setNotification] = useState(null);
  const { theme, toggleTheme } = useTheme();
  const { togglePlay } = usePlayer();
  const { user } = useAuth();

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((o) => !o);
      } else if (
        e.code === 'Space' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
      ) {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [togglePlay]);

  const handleNotify = useCallback((type, message) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification((curr) => (curr?.message === message ? null : curr));
    }, 4000);
  }, []);

  return (
    <>
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      <div className="relative flex min-h-screen text-zinc-900 dark:text-zinc-100 transition-colors duration-300">
        {/* Soothing Sky-Blue Ambient Gradient Background */}
        <div
          className="pointer-events-none fixed inset-0 -z-10 bg-gradient-to-br from-sky-50 via-white to-sky-100/70 dark:from-black dark:via-[#05080f] dark:to-[#04101c]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none fixed -top-32 -left-32 -z-10 h-96 w-96 rounded-full bg-sky-300/25 dark:bg-sky-500/15 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none fixed bottom-0 right-0 -z-10 h-96 w-96 rounded-full bg-sky-400/20 dark:bg-sky-400/10 blur-3xl"
          aria-hidden="true"
        />

        <Sidebar
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        />

        <div
          className={`flex flex-1 flex-col min-w-0 pb-32 transition-all duration-300 ${
            sidebarCollapsed ? 'lg:pl-28' : 'lg:pl-72'
          }`}
        >
        <header className="sticky top-4 z-30 mx-4 sm:mx-6 lg:mx-8 mt-4 flex items-center justify-between rounded-2xl border border-white/50 dark:border-white/10 bg-white/55 dark:bg-zinc-900/45 px-4 py-3 sm:px-6 backdrop-blur-2xl shadow-lg shadow-black/5 dark:shadow-black/30 transition-colors duration-300">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl p-2 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 lg:hidden">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-sky-600 text-black">
                <Disc3 className="h-4 w-4" />
              </div>
              <span className="text-base font-extrabold text-zinc-900 dark:text-white">
                SonicPulse
              </span>
            </div>
            <p className="hidden lg:block text-sm font-medium text-zinc-600 dark:text-zinc-300">
              Good evening,{' '}
              <span className="font-extrabold text-zinc-900 dark:text-white uppercase tracking-wide">
                {user?.name || 'Alex Rivera'}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:border-violet-400 dark:hover:border-lime-400 transition-all"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Quick Jump</span>
              <kbd className="rounded bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 text-[10px] font-bold">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="inline-flex items-center gap-2 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-200 shadow-sm hover:border-violet-400 dark:hover:border-lime-400 transition-all"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-lime-400" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-violet-600" />
                <span>Dark</span>
              </>
            )}
          </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Routes>
            <Route path="/" element={<HomePage onNotify={handleNotify} />} />
            <Route path="/search" element={<SearchPage onNotify={handleNotify} />} />
            <Route path="/discover" element={<DiscoverPage onNotify={handleNotify} />} />
            <Route path="/sessions" element={<SceneSessionsPage onNotify={handleNotify} />} />
            <Route path="/atlas" element={<TasteAtlasPage onNotify={handleNotify} />} />
            <Route path="/rooms" element={<ListeningRoomsPage onNotify={handleNotify} />} />
            <Route path="/moments" element={<ListeningMomentsPage onNotify={handleNotify} />} />
            <Route path="/playlists" element={<PlaylistsPage onNotify={handleNotify} />} />
            <Route path="/artists" element={<ArtistsPage onNotify={handleNotify} />} />
            <Route path="/stats" element={<StatsPage onNotify={handleNotify} />} />
            <Route path="/library" element={<LibraryPage onNotify={handleNotify} />} />
            <Route path="/profile" element={<ProfilePage onNotify={handleNotify} />} />
          </Routes>
        </main>
      </div>

      <PlayerBar />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} onNotify={handleNotify} />
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
      <Toast notification={notification} onClose={() => setNotification(null)} />
    </div>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <PlayerProvider>
            <AppShell />
          </PlayerProvider>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
