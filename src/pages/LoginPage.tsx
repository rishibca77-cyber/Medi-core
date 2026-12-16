import { Eye, EyeOff } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  authService,
  extractApiErrorDetails,
  type AuthStatusData,
} from '../services/api';

interface LocationState {
  from?: string;
  notice?: string;
}

export function LoginPage() {
  const { isAuthenticated, isSubmitting, authNotice, clearAuthNotice, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = (location.state as LocationState | null) ?? null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authStatus, setAuthStatus] = useState<AuthStatusData | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    authService
      .getStatus()
      .then((envelope) => {
        if (active) {
          setAuthStatus(envelope.data);
        }
      })
      .catch(() => {
        if (active) {
          setAuthStatus(null);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const targetDestination =
    locationState?.from && locationState.from !== '/login' && locationState.from !== '/register'
      ? locationState.from
      : '/';

  if (isAuthenticated) {
    return <Navigate to={targetDestination} replace />;
  }

  const noticeText = locationState?.notice || authNotice;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearAuthNotice();
    setFormError(null);
    setFieldErrors({});

    const localErrors: Record<string, string> = {};
    if (!email.trim()) {
      localErrors.email = 'Enter your email address.';
    }
    if (!password) {
      localErrors.password = 'Enter your password.';
    }

    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      setFormError('Please enter both your email address and password.');
      return;
    }

    try {
      await login({ email: email.trim(), password });
      navigate(targetDestination, { replace: true });
    } catch (error) {
      const parsed = extractApiErrorDetails(error);
      setFormError(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mx-auto max-w-md rounded-xl border border-[#E2E8F0] bg-white p-8">
        <p className="text-sm font-medium text-[#0F766E]">MediCore Portal Access</p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#1E293B]">
          Log in to access the website
        </h1>
        <p className="mt-2 text-sm text-[#64748B]">
          Sign in with your MediCore email and password to unlock the full hospital website and
          clinical workspace.
        </p>

        {noticeText && (
          <div
            role="status"
            className="mt-5 rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-[#0F766E]"
          >
            {noticeText}
          </div>
        )}

        {authStatus && authStatus.registeredUsersCount === 0 && !noticeText && (
          <div className="mt-5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs text-[#64748B]">
            <p className="font-semibold text-[#1E293B]">First-Time Database Setup</p>
            <p className="mt-1">
              Enter your email and password below to sign in immediately, or create a customized
              role account first.
            </p>
            <Link
              to="/register"
              className="mt-2.5 inline-block font-semibold text-[#0F766E] hover:underline"
            >
              Register new account →
            </Link>
          </div>
        )}

        {authStatus && authStatus.registeredAccounts.length > 0 && (
          <div className="mt-5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs">
            <p className="font-medium text-[#64748B]">Registered accounts in this database:</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {authStatus.registeredAccounts.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => {
                    setEmail(acc.email);
                    setFormError(null);
                  }}
                  className="rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-left font-mono text-xs text-[#1E293B] hover:border-[#0F766E] hover:text-[#0F766E] transition-colors"
                >
                  {acc.email} · {acc.role}
                </button>
              ))}
            </div>
          </div>
        )}

        {formError && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {formError}
          </div>
        )}

        <form onSubmit={(event) => void handleSubmit(event)} noValidate className="mt-6 space-y-5">
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-[#1E293B]">
              Email address
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@hospital.org"
              aria-invalid={Boolean(fieldErrors.email)}
              className="mt-1.5 block w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-[#64748B] focus:border-[#0F766E] focus:outline-none"
            />
            {fieldErrors.email && (
              <p className="mt-1.5 text-xs text-red-700">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className="block text-sm font-medium text-[#1E293B]">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-[#0F766E] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative mt-1.5">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                aria-invalid={Boolean(fieldErrors.password)}
                className="block w-full rounded-lg border border-[#E2E8F0] bg-white py-2.5 pl-3.5 pr-11 text-sm text-[#1E293B] placeholder:text-[#64748B] focus:border-[#0F766E] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center text-[#64748B] hover:text-[#1E293B]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="mt-1.5 text-xs text-red-700">{fieldErrors.password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#115E59] disabled:opacity-60"
          >
            {isSubmitting ? 'Signing In...' : 'Log In'}
          </button>
        </form>

        <div className="mt-6 border-t border-[#E2E8F0] pt-5 text-center text-sm text-[#64748B]">
          New to MediCore?{' '}
          <Link to="/register" className="font-medium text-[#0F766E] hover:underline">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}
