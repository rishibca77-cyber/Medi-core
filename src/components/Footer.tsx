import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Footer() {
  const { isAuthenticated } = useAuth();

  return (
    <footer className="border-t border-[#E2E8F0] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <Link
              to={isAuthenticated ? '/' : '/login'}
              className="font-display text-lg font-bold tracking-tight text-[#0F766E]"
            >
              MediCore
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#64748B]">
              Advanced Hospital Management System engineered on the MERN stack for clinical
              coordination, patient records, diagnostics, pharmacy, and hospital operations.
            </p>
          </div>

          {isAuthenticated ? (
            <div className="md:col-span-3">
              <h2 className="text-xs font-semibold tracking-wider text-[#1E293B] uppercase">
                Website
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm text-[#64748B]">
                <li>
                  <Link to="/" className="hover:text-[#0F766E] transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/account" className="hover:text-[#0F766E] transition-colors">
                    Clinical Portal
                  </Link>
                </li>
                <li>
                  <Link to="/departments" className="hover:text-[#0F766E] transition-colors">
                    Clinical Departments
                  </Link>
                </li>
                <li>
                  <Link to="/architecture" className="hover:text-[#0F766E] transition-colors">
                    System Architecture
                  </Link>
                </li>
                <li>
                  <Link to="/roadmap" className="hover:text-[#0F766E] transition-colors">
                    Development Roadmap
                  </Link>
                </li>
              </ul>
            </div>
          ) : (
            <div className="md:col-span-3">
              <h2 className="text-xs font-semibold tracking-wider text-[#1E293B] uppercase">
                Access Control
              </h2>
              <p className="mt-3 text-sm text-[#64748B]">
                Log in with your MediCore credentials to unlock all website sections and hospital
                modules.
              </p>
            </div>
          )}

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold tracking-wider text-[#1E293B] uppercase">
              Portal Access
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-[#64748B]">
              {isAuthenticated ? (
                <li>
                  <Link to="/account" className="hover:text-[#0F766E] transition-colors">
                    Open Clinical Workspace
                  </Link>
                </li>
              ) : (
                <>
                  <li>
                    <Link to="/login" className="hover:text-[#0F766E] transition-colors">
                      Staff &amp; Patient Log In
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className="hover:text-[#0F766E] transition-colors">
                      Create an Account
                    </Link>
                  </li>
                  <li>
                    <Link to="/forgot-password" className="hover:text-[#0F766E] transition-colors">
                      Reset Password
                    </Link>
                  </li>
                </>
              )}
              <li className="text-xs text-[#64748B]">
                MERN Stack · Local MongoDB (mongodb://localhost:27017)
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#E2E8F0] pt-6 text-xs text-[#64748B] sm:flex-row sm:items-center">
          <p>&copy; 2026 MediCore Hospital Management System.</p>
          <p>Full MERN Stack Web Platform · Antigravity IDE Ready</p>
        </div>
      </div>
    </footer>
  );
}
