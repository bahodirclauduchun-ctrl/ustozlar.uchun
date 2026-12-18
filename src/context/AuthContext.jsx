import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [recovering, setRecovering] = useState(false);

  // Restore the Supabase session, then follow sign-in / sign-out events.
  useEffect(() => {
    let active = true;
    authService.getSessionUser().then((u) => {
      if (!active) return;
      setUser(u);
      setInitializing(false);
    });
    const unsubscribe = authService.onAuthChange((event, u) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY') setRecovering(true);
      // Token refreshes would otherwise replace the user object on every tick.
      if (event === 'TOKEN_REFRESHED') return;
      setUser(u);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const login = async (credentials) => {
    const u = await authService.login(credentials);
    setUser(u);
    return u;
  };

  const register = async (data) => {
    const u = await authService.register(data);
    setUser(u);
    return u;
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  const updateProfile = async (updates) => {
    const u = await authService.updateProfile(user, updates);
    setUser(u);
    return u;
  };

  const changePassword = (current, next) => authService.changePassword(user.email, current, next);

  const setNewPassword = async (password) => {
    await authService.setNewPassword(password);
    setRecovering(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        initializing,
        recovering,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        updateProfile,
        changePassword,
        setNewPassword,
        requestPasswordReset: authService.requestPasswordReset,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
