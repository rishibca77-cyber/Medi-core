import { Eye, EyeOff } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService, extractApiErrorDetails, type UserRole } from '../services/api';

const STANDARD_ROLE_OPTIONS: Array<{ value: UserRole; label: string }> = [
  { value: 'patient', label: 'Patient' },
  { value: 'doctor', label: 'Doctor' },
  { value: 'pharmacist', label: 'Pharmacist' },
  { value: 'lab_staff', label: 'Laboratory Staff' },
];

export function RegisterPage() {
  const { isAuthenticated, isSubmitting, register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>('patient');
  const [department, setDepartment] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [adminBootstrapAvailable, setAdminBootstrapAvailable] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    authService
      .getStatus()
      .then((envelope) => {
        if (active) {
          setAdminBootstrapAvailable(envelope.data.adminBootstrapAvailable);
        }
      })
      .catch(() => {
        if (active) {
          setAdminBootstrapAvailable(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const roleOptions: Array<{ value: UserRole; label: string }> = [
    {
      value: 'admin',
      label: adminBootstrapAvailable ? 'Administrator (First-Run Setup)' : 'Administrator',
    },
    ...STANDARD_ROLE_OPTIONS,
  ];

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const localErrors: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      localErrors.fullName = 'Full name must be at least 2 characters.';
    }
    if (!email.trim()) {
      localErrors.email = 'Enter a valid email address.';
    }
    if (password.length < 8) {
      localErrors.password = 'Password must be at least 8 characters long.';
    }
    if (password !== confirmPassword) {
      localErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      setFormError('Please correct the highlighted fields below.');
      return;
    }

    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role,
        ...(department.trim() ? { department: department.trim() } : {}),
      });
      navigate('/', { replace: true });
    } catch (error) {
      const parsed = extractApiErrorDetails(error);
      setFormError(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mx-auto max-w-lg rounded-xl border border-[#E2E8F0] bg-white p-8">
        <p className="text-sm font-medium text-[#0F766E]">MediCore Account Registration</p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#1E293B]">
          Create your MediCore account
        </h1>
        <p className="mt-2 text-sm text-[#64748B]">
          Passwords are hashed on the server with bcryptjs and authenticated with short-lived JWT
          tokens. Use fictional test details during development.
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
            <label htmlFor="register-name" className="block text-sm font-medium text-[#1E293B]">
              Full name
            </label>
            <input
              id="register-name"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Dr. Elena Vance"
              aria-invalid={Boolean(fieldErrors.fullName)}
              className="mt-1.5 block w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-[#64748B] focus:border-[#0F766E] focus:outline-none"
            />
            {fieldErrors.fullName && (
              <p className="mt-1.5 text-xs text-red-700">{fieldErrors.fullName}</p>
            )}
          </div>

          <div>
            <label htmlFor="register-email" className="block text-sm font-medium text-[#1E293B]">
              Email address
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="elena.vance@medicore.test"
              aria-invalid={Boolean(fieldErrors.email)}
              className="mt-1.5 block w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-[#64748B] focus:border-[#0F766E] focus:outline-none"
            />
            {fieldErrors.email && (
              <p className="mt-1.5 text-xs text-red-700">{fieldErrors.email}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="register-role" className="block text-sm font-medium text-[#1E293B]">
                Hospital role
              </label>
              <select
                id="register-role"
                name="role"
                value={role}
                onChange={(event) => setRole(event.target.value as UserRole)}
                className="mt-1.5 block w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] focus:border-[#0F766E] focus:outline-none"
              >
                {roleOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {fieldErrors.role && (
                <p className="mt-1.5 text-xs text-red-700">{fieldErrors.role}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-department"
                className="block text-sm font-medium text-[#1E293B]"
              >
                Department <span className="font-normal text-[#64748B]">(Optional)</span>
              </label>
              <input
                id="register-department"
                name="department"
                type="text"
                value={department}
                onChange={(event) => setDepartment(event.target.value)}
                placeholder="e.g. Cardiology"
                className="mt-1.5 block w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-[#64748B] focus:border-[#0F766E] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="register-password"
                className="block text-sm font-medium text-[#1E293B]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Min. 8 characters"
                  aria-invalid={Boolean(fieldErrors.password)}
                  className="block w-full rounded-lg border border-[#E2E8F0] bg-white py-2.5 pl-3.5 pr-10 text-sm text-[#1E293B] placeholder:text-[#64748B] focus:border-[#0F766E] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 inline-flex w-10 items-center justify-center text-[#64748B] hover:text-[#1E293B]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1.5 text-xs text-red-700">{fieldErrors.password}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-confirm-password"
                className="block text-sm font-medium text-[#1E293B]"
              >
                Confirm password
              </label>
              <input
                id="register-confirm-password"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Re-enter password"
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
                className="mt-1.5 block w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-[#64748B] focus:border-[#0F766E] focus:outline-none"
              />
              {fieldErrors.confirmPassword && (
                <p className="mt-1.5 text-xs text-red-700">{fieldErrors.confirmPassword}</p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#115E59] disabled:opacity-60"
          >
            {isSubmitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 border-t border-[#E2E8F0] pt-5 text-center text-sm text-[#64748B]">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-[#0F766E] hover:underline">
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
}
