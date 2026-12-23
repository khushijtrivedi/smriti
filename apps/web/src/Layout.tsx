import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router';
import UserMenu from './components/UserMenu';

export default function Layout() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const location = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  function toggleTheme() {
    const next = !dark;
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light');
    } catch {
      // storage blocked, theme just won't persist
    }
    setDark(next);
  }

  function goBack() {
    const next = params.get('next');
    if (next) return navigate(next); // login/signup/forgot: back to where the user came from
    if (location.key === 'default') return navigate('/'); // opened directly, no history
    navigate(-1);
  }

  return (
    <div className="min-h-screen bg-stone-50 font-serif text-stone-800 dark:bg-stone-950 dark:text-stone-100">
      <header className="flex items-center justify-between gap-2 border-b border-stone-200 px-4 py-3 sm:px-6 sm:py-4 dark:border-stone-800">
        <div className="flex items-center gap-2">
          {location.pathname !== '/' && (
            <button
              onClick={goBack}
              aria-label="Go back"
              className="grid h-9 w-9 place-items-center rounded-full hover:bg-stone-200 dark:hover:bg-stone-800"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
          )}
          <Link to="/" className="whitespace-nowrap text-xl font-medium">
            Smriti
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <nav className="hidden items-center gap-5 text-sm text-stone-600 sm:flex dark:text-stone-300">
            <Link to="/foundations" className="hover:text-stone-900 dark:hover:text-stone-50">
              Foundations
            </Link>
            <Link to="/patterns" className="hover:text-stone-900 dark:hover:text-stone-50">
              Patterns
            </Link>
          </nav>

          <Link
            to="/upload"
            className="shrink-0 whitespace-nowrap rounded-full bg-stone-800 px-3 py-1.5 text-sm text-stone-50 hover:bg-stone-700 sm:px-4 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-stone-300"
          >
            Upload<span className="hidden sm:inline"> your pattern</span>
          </Link>

          <button
            onClick={toggleTheme}
            aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="grid h-9 w-9 place-items-center rounded-full hover:bg-stone-200 dark:hover:bg-stone-800"
          >
            {dark ? (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
              </svg>
            )}
          </button>

          {import.meta.env.VITE_AUTH_ENABLED === 'true' && <UserMenu />}
        </div>
      </header>

      <nav className="flex gap-5 border-b border-stone-200 px-4 py-2 text-sm text-stone-600 sm:hidden dark:border-stone-800 dark:text-stone-300">
        <Link to="/foundations" className="hover:text-stone-900 dark:hover:text-stone-50">
          Foundations
        </Link>
        <Link to="/patterns" className="hover:text-stone-900 dark:hover:text-stone-50">
          Patterns
        </Link>
      </nav>

      <main className="px-4 py-6 sm:px-6 sm:py-10">
        <Outlet />
      </main>
    </div>
  );
}