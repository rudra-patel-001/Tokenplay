import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchCurrentUser, loginUser, registerUser } from '../api/auth';
import { getAuthToken, setAuthToken } from '../api/http';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [theme, setTheme] = useState(() => sessionStorage.getItem('tp_theme_orange') || 'light');
  const [soundEnabled, setSoundEnabled] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    sessionStorage.setItem('tp_theme_orange', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  const playSound = useCallback(
    (type = 'click') => {
      if (!soundEnabled || typeof window === 'undefined') return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        const presets = {
          click: { freq: 520, duration: 0.06, type: 'sine' },
          win: { freq: 780, duration: 0.22, type: 'triangle' },
          lose: { freq: 220, duration: 0.18, type: 'sawtooth' },
        };
        const cfg = presets[type] || presets.click;
        osc.type = cfg.type;
        osc.frequency.setValueAtTime(cfg.freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + cfg.duration);

        osc.start();
        osc.stop(ctx.currentTime + cfg.duration);
      } catch {
        // Ignore blocked audio contexts
      }
    },
    [soundEnabled]
  );

  const logout = useCallback(() => {
    setAuthToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      const existingToken = getAuthToken();
      if (!existingToken) {
        if (active) setInitializing(false);
        return;
      }
      try {
        const res = await fetchCurrentUser();
        if (active) setUser(res.user);
      } catch {
        setAuthToken(null);
        if (active) setUser(null);
      } finally {
        if (active) setInitializing(false);
      }
    }
    restoreSession();

    const handleExpired = () => logout();
    window.addEventListener('auth:expired', handleExpired);
    return () => {
      active = false;
      window.removeEventListener('auth:expired', handleExpired);
    };
  }, [logout]);

  const login = useCallback(async (credentials) => {
    const { user: loggedInUser, token } = await loginUser(credentials);
    setAuthToken(token);
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const register = useCallback(async (details) => {
    const { user: createdUser, token } = await registerUser(details);
    setAuthToken(token);
    setUser(createdUser);
    return createdUser;
  }, []);

  const updateDisplayName = useCallback((name) => {
    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      throw new Error('Name must be at least 2 characters.');
    }
    setUser((current) => (current ? { ...current, name: trimmedName } : current));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        initializing,
        login,
        register,
        updateDisplayName,
        logout,
        theme,
        toggleTheme,
        soundEnabled,
        toggleSound,
        playSound,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}