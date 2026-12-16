import type { FieldValidationError } from '../utils/apiError';

export type UserRole = 'admin' | 'doctor' | 'patient' | 'pharmacist' | 'lab_staff';

export const ALLOWED_ROLES: readonly UserRole[] = [
  'admin',
  'doctor',
  'patient',
  'pharmacist',
  'lab_staff',
] as const;

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
  department?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(rawEmail: unknown): string {
  return typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
}

export function validateRegisterInput(body: Record<string, unknown>): {
  errors: FieldValidationError[];
  data?: RegisterInput;
} {
  const errors: FieldValidationError[] = [];

  const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';
  const rawRole = typeof body.role === 'string' ? body.role.trim().toLowerCase() : 'patient';
  const department = typeof body.department === 'string' ? body.department.trim() : undefined;

  if (fullName.length < 2 || fullName.length > 80) {
    errors.push({ field: 'fullName', message: 'Full name must be between 2 and 80 characters.' });
  }

  if (!EMAIL_PATTERN.test(email) || email.length > 120) {
    errors.push({ field: 'email', message: 'Enter a valid email address.' });
  }

  if (password.length < 8 || password.length > 128) {
    errors.push({
      field: 'password',
      message: 'Password must be between 8 and 128 characters.',
    });
  }

  if (!ALLOWED_ROLES.includes(rawRole as UserRole)) {
    errors.push({
      field: 'role',
      message: 'Select a valid MediCore role.',
    });
  }

  if (department && department.length > 80) {
    errors.push({
      field: 'department',
      message: 'Department name must be 80 characters or fewer.',
    });
  }

  if (errors.length > 0) {
    return { errors };
  }

  return {
    errors: [],
    data: {
      fullName,
      email,
      password,
      role: rawRole as UserRole,
      ...(department ? { department } : {}),
    },
  };
}

export function validateLoginInput(body: Record<string, unknown>): {
  errors: FieldValidationError[];
  data?: LoginInput;
} {
  const errors: FieldValidationError[] = [];
  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';

  if (!EMAIL_PATTERN.test(email)) {
    errors.push({ field: 'email', message: 'Enter a valid email address.' });
  }

  if (!password) {
    errors.push({ field: 'password', message: 'Password is required.' });
  }

  if (errors.length > 0) {
    return { errors };
  }

  return {
    errors: [],
    data: { email, password },
  };
}
