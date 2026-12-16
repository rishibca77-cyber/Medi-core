import { Menu, X } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { mobileNavOpen, toggleMobileNav, closeMobileNav } = useAppContext();
  const { isAuthenticated, isSubmitting, user, logout } = useAuth();
  const navigate = useNavigate();

  // Website navigation links are strictly available ONLY after logging in
  const authenticatedNavLinks = [
    { to: '/', label: 'Home', end: true },
    { to: '/account', label: 'Clinical Portal', end: false },
    { to: '/departments', label: 'Departments', end: false },
    { to: '/architecture', label: 'Architecture', end: false },
    { to: '/roadmap', label: 'Roadmap', end: false },
  ];

  const handleLogout = async () => {
    closeMobileNav();
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single clean brand wordmark */}
        <Link
          to={isAuthenticated ? '/' : '/login'}
          onClick={closeMobileNav}
          className="font-display text-xl font-bold tracking-tight text-[#0F766E] whitespace-nowrap shrink-0"
        >
          MediCore
        </Link>

        {/* Zone 2: Website navigation links (unlocked only after login) */}
        {isAuthenticated ? (
          <nav
            aria-label="Main website navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#64748B]"
          >
            {authenticatedNavLinks.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'border-[#0F766E] text-[#1E293B]'
                      : 'border-transparent hover:text-[#1E293B] hover:border-slate-300'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        ) : (
          <p className="hidden md:block text-xs font-medium text-[#64748B]">
            Authentication required to access the MediCore website
          </p>
        )}

        {/* Zone 3: Auth action */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {isAuthenticated ? (
            <>
              {user && (
                <span className="text-xs font-medium text-[#64748B] whitespace-nowrap">
                  {user.fullName}
                </span>
              )}
              <button
                type="button"
                onClick={() => void handleLogout()}
                disabled={isSubmitting}
                className="rounded-lg bg-[#1E293B] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {isSubmitting ? 'Logging Out...' : 'Log Out'}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                to="/login"
                className="rounded-lg bg-[#0F766E] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#115E59] whitespace-nowrap shrink-0"
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#1E293B] transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                Create Account
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={toggleMobileNav}
          aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileNavOpen}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#1E293B] hover:bg-slate-50 md:hidden shrink-0"
        >
          {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileNavOpen && (
        <div className="border-t border-[#E2E8F0] bg-white md:hidden">
          <nav
            aria-label="Mobile website navigation"
            className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
          >
            {isAuthenticated ? (
              <>
                {authenticatedNavLinks.map(({ to, label, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={closeMobileNav}
                    className={({ isActive }) =>
                      `flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#0F766E]/10 text-[#0F766E]'
                          : 'text-[#64748B] hover:bg-slate-50 hover:text-[#1E293B]'
                      }`
                    }
                  >
                    {label}
                  </NavLink>
                ))}
                <div className="mt-3 border-t border-[#E2E8F0] pt-3">
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    disabled={isSubmitting}
                    className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#1E293B] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
                  >
                    {isSubmitting ? 'Logging Out...' : 'Log Out'}
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={closeMobileNav}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#115E59]"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  onClick={closeMobileNav}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-medium text-[#1E293B] transition-colors hover:bg-slate-50"
                >
                  Create Account
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
