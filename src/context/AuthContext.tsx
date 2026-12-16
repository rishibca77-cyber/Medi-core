import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  authService,
  setAuthAccessToken,
  type LoginPayload,
  type RegisterPayload,
  type UserProfile,
} from '../services/api';

interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  isSubmitting: boolean;
  authNotice: string | null;
  clearAuthNotice: () => void;
  login: (payload: LoginPayload) => Promise<UserProfile>;
  register: (payload: RegisterPayload) => Promise<UserProfile>;
  resetPassword: (payload: { email: string; newPassword: string }) => Promise<UserProfile>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<UserProfile | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const clearAuthNotice = useCallback(() => {
    setAuthNotice(null);
  }, []);

  // Automatically restore active session from HttpOnly cookie on initial page load without 401 console errors
  useEffect(() => {
    let active = true;
    authService
      .getStatus()
      .then((envelope) => {
        if (active) {
          setUser(envelope.data?.currentUser ?? null);
        }
      })
      .catch(() => {
        if (active) {
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setIsInitializing(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (payload: LoginPayload): Promise<UserProfile> => {
    setIsSubmitting(true);
    try {
      const envelope = await authService.login(payload);
      setAuthAccessToken(envelope.data.accessToken);
      setUser(envelope.data.user);
      setAuthNotice(null);
      return envelope.data.user;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const register = useCallback(async (payload: RegisterPayload): Promise<UserProfile> => {
    setIsSubmitting(true);
    try {
      const envelope = await authService.register(payload);
      setAuthAccessToken(envelope.data.accessToken);
      setUser(envelope.data.user);
      setAuthNotice(null);
      return envelope.data.user;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const resetPassword = useCallback(
    async (payload: { email: string; newPassword: string }): Promise<UserProfile> => {
      setIsSubmitting(true);
      try {
        const envelope = await authService.resetPassword(payload);
        setAuthAccessToken(envelope.data.accessToken);
        setUser(envelope.data.user);
        setAuthNotice(null);
        return envelope.data.user;
      } finally {
        setIsSubmitting(false);
      }
    },
    []
  );

  const logout = useCallback(async (): Promise<void> => {
    setIsSubmitting(true);
    try {
      try {
        await authService.logout();
      } catch {
        // Proceed with local state cleanup even if network request fails
      }
      setAuthAccessToken(null);
      setUser(null);
      setAuthNotice('You have been logged out and your session token has been revoked.');
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const refreshProfile = useCallback(async (): Promise<UserProfile | null> => {
    const envelope = await authService.getCurrentUser();
    setUser(envelope.data.user);
    return envelope.data.user;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitializing,
      isSubmitting,
      authNotice,
      clearAuthNotice,
      login,
      register,
      resetPassword,
      logout,
      refreshProfile,
    }),
    [
      user,
      isInitializing,
      isSubmitting,
      authNotice,
      clearAuthNotice,
      login,
      register,
      resetPassword,
      logout,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
