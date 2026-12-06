import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CATALOGUE_DEFAULTS, ENV_CONFIG } from '../config/constants';
import {
  callApi,
  clearStoredToken,
  fetchPublicBootstrap,
  getStoredToken,
  invalidatePublicBootstrapCache,
  isBackendConfigured,
  setStoredToken,
} from '../services/api';
import type { AuthUser, ClientRecord, ServiceOffering, TestimonialRecord } from '../types';

interface SessionResponse {
  session: {
    token: string;
    expiresAt: string;
    user: AuthUser;
  };
  client: ClientRecord | null;
}

interface PublicBootstrapPayload {
  services: ServiceOffering[];
  testimonials: TestimonialRecord[];
  settings: Record<string, string>;
}

interface AuthContextValue {
  user: AuthUser | null;
  client: ClientRecord | null;
  authLoading: boolean;
  isAuthenticated: boolean;
  isClient: boolean;
  isStaff: boolean;
  isAdmin: boolean;
  services: ServiceOffering[];
  testimonials: TestimonialRecord[];
  publicSettings: Record<string, string>;
  backendConfigured: boolean;
  backendReachable: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  adminLogin: (email: string, password: string) => Promise<AuthUser>;
  verifyOtpAndLogin: (email: string, otpCode: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  refreshPublicData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [client, setClient] = useState<ClientRecord | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  const [services, setServices] = useState<ServiceOffering[]>(CATALOGUE_DEFAULTS);
  const [testimonials, setTestimonials] = useState<TestimonialRecord[]>([]);
  const [publicSettings, setPublicSettings] = useState<Record<string, string>>({
    PLATFORM_NAME: ENV_CONFIG.APP_NAME,
    HERO_MEDIA_MODE: 'SHOWCASE',
    HERO_MEDIA_URL: '',
  });
  const [backendReachable, setBackendReachable] = useState<boolean>(false);
  const backendConfigured = isBackendConfigured();

  const refreshPublicData = useCallback(async (force = false) => {
    if (!isBackendConfigured()) {
      setBackendReachable(false);
      return;
    }
    try {
      if (force) invalidatePublicBootstrapCache();
      const data = await fetchPublicBootstrap<PublicBootstrapPayload>(force);
      if (Array.isArray(data.services) && data.services.length > 0) {
        setServices(data.services);
      }
      if (Array.isArray(data.testimonials)) {
        setTestimonials(data.testimonials);
      }
      if (data.settings) {
        setPublicSettings((prev) => ({ ...prev, ...data.settings }));
      }
      setBackendReachable(true);
    } catch {
      setBackendReachable(false);
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    const token = getStoredToken();
    if (!token || !isBackendConfigured()) {
      setUser(null);
      setClient(null);
      setAuthLoading(false);
      return;
    }

    try {
      const res = await callApi<{ user: AuthUser; client: ClientRecord | null }>('auth.me');
      setUser(res.user);
      setClient(res.client);
    } catch {
      clearStoredToken();
      setUser(null);
      setClient(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData(false);
    void refreshAuth();
  }, [refreshPublicData, refreshAuth]);

  const applySession = (res: SessionResponse): AuthUser => {
    setStoredToken(res.session.token);
    setUser(res.session.user);
    setClient(res.client || null);
    return res.session.user;
  };

  const login = async (email: string, password: string): Promise<AuthUser> => {
    const res = await callApi<SessionResponse>('auth.login', { email, password }, { skipAuth: true });
    return applySession(res);
  };

  const adminLogin = async (email: string, password: string): Promise<AuthUser> => {
    const res = await callApi<SessionResponse>(
      'auth.adminLogin',
      { email, password },
      { skipAuth: true }
    );
    return applySession(res);
  };

  const verifyOtpAndLogin = async (email: string, otpCode: string): Promise<AuthUser> => {
    const res = await callApi<SessionResponse>(
      'auth.verifyOtp',
      { email, otpCode },
      { skipAuth: true }
    );
    return applySession(res);
  };

  const logout = async (): Promise<void> => {
    try {
      if (getStoredToken() && isBackendConfigured()) {
        await callApi('auth.logout');
      }
    } catch {
      // Ignore network errors during logout cleanup
    } finally {
      clearStoredToken();
      setUser(null);
      setClient(null);
    }
  };

  const value: AuthContextValue = {
    user,
    client,
    authLoading,
    isAuthenticated: Boolean(user),
    isClient: user?.role === 'CLIENT',
    isStaff: user?.role === 'ADMIN' || user?.role === 'OPS_MANAGER',
    isAdmin: user?.role === 'ADMIN',
    services,
    testimonials,
    publicSettings,
    backendConfigured,
    backendReachable,
    login,
    adminLogin,
    verifyOtpAndLogin,
    logout,
    refreshAuth,
    refreshPublicData: () => refreshPublicData(true),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
