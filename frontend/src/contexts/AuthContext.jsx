import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authService from '../services/auth';
import { setAuthToken, setUnauthorizedHandler } from '../services/api';
import { useToast } from './ToastContext';

const STORAGE_KEY = 'blog.auth';

const AuthContext = createContext(null);

function readSession() {
  try {
    const session = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    return session?.token ? session : null;
  } catch {
    return null;
  }
}

function saveSession(session) {
  try {
    if (session) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {}
}

function initialState() {
  const session = readSession();
  if (!session) return { status: 'anonymous', user: null };
  setAuthToken(session.token);
  return { status: 'checking', user: session.user ?? null };
}

export function AuthProvider({ children }) {
  const [state, setState] = useState(initialState);
  const toast = useToast();

  const logout = useCallback(() => {
    saveSession(null);
    setAuthToken(null);
    setState({ status: 'anonymous', user: null });
  }, []);

  const expire = useCallback(() => {
    logout();
    toast('Sua sessão expirou. Entre novamente.', { tone: 'error' });
  }, [logout, toast]);

  const login = useCallback(async (email, password) => {
    const { token, user } = await authService.login(email, password);
    setAuthToken(token);
    saveSession({ token, user });
    setState({ status: 'authenticated', user });
    return user;
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(expire);
    return () => setUnauthorizedHandler(null);
  }, [expire]);

  useEffect(() => {
    if (state.status !== 'checking') return undefined;
    const controller = new AbortController();
    authService
      .getCurrentUser({ signal: controller.signal })
      .then((user) => setState({ status: 'authenticated', user }))
      .catch((err) => {
        if (controller.signal.aborted) return;
        if (err.status === 401) expire();
        else setState((prev) => ({ ...prev, status: 'authenticated' }));
      });
    return () => controller.abort();
  }, [state.status, expire]);

  const value = useMemo(
    () => ({
      user: state.user,
      status: state.status,
      isAuthenticated: state.status === 'authenticated',
      login,
      logout,
    }),
    [state, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth precisa estar dentro de <AuthProvider>.');
  return context;
}
