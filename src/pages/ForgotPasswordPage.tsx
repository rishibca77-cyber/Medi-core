import { Eye, EyeOff } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { extractApiErrorDetails } from '../services/api';

export function ForgotPasswordPage() {
  const { isAuthenticated, isSubmitting, resetPassword } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const localErrors: Record<string, string> = {};
    if (!email.trim()) {
      localErrors.email = 'Enter your registered email address.';
    }
    if (newPassword.length < 8) {
      localErrors.newPassword = 'New password must be at least 8 characters long.';
    }
    if (newPassword !== confirmPassword) {
      localErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      setFormError('Please correct the highlighted fields below.');
      return;
    }

    try {
      await resetPassword({ email: email.trim(), newPassword });
      navigate('/', { replace: true });
    } catch (error) {
      const parsed = extractApiErrorDetails(error);
      setFormError(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mx-auto max-w-md rounded-xl border border-[#E2E8F0] bg-white p-8">
        <p className="text-sm font-medium text-[#0F766E]">MediCore Credential Recovery</p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#1E293B]">
          Reset your account password
        </h1>
        <p className="mt-2 text-sm text-[#64748B]">
          Enter your MediCore email address and a new password to update your bcrypt hash and unlock
          the website immediately.
        </p>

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
            <label htmlFor="reset-email" className="block text-sm font-medium text-[#1E293B]">
              Email address
            </label>
            <input
              id="reset-email"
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
            <label htmlFor="reset-password" className="block text-sm font-medium text-[#1E293B]">
              New password
            </label>
            <div className="relative mt-1.5">
              <input
                id="reset-password"
                name="newPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="Min. 8 characters"
                aria-invalid={Boolean(fieldErrors.newPassword)}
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
            {fieldErrors.newPassword && (
              <p className="mt-1.5 text-xs text-red-700">{fieldErrors.newPassword}</p>
            )}
          </div>

          <div>
            <label htmlFor="reset-confirm" className="block text-sm font-medium text-[#1E293B]">
              Confirm new password
            </label>
            <input
              id="reset-confirm"
              name="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Re-enter new password"
              aria-invalid={Boolean(fieldErrors.confirmPassword)}
              className="mt-1.5 block w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-[#64748B] focus:border-[#0F766E] focus:outline-none"
            />
            {fieldErrors.confirmPassword && (
              <p className="mt-1.5 text-xs text-red-700">{fieldErrors.confirmPassword}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#115E59] disabled:opacity-60"
          >
            {isSubmitting ? 'Updating Password...' : 'Reset Password & Enter Website'}
          </button>
        </form>

        <div className="mt-6 border-t border-[#E2E8F0] pt-5 text-center text-sm text-[#64748B]">
          Remembered your password?{' '}
          <Link to="/login" className="font-medium text-[#0F766E] hover:underline">
            Back to Log In
          </Link>
        </div>
      </div>
    </div>
  );
}
