import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { lsGetCurrentUser } from '../services/localStorage.service';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // Sync with localStorage on mount + on storage events (cross-tab)
  const sync = useCallback(() => {
    const u = lsGetCurrentUser();
    setUser(u);
    setLoading(false);
  }, []);

  useEffect(() => {
    sync();
    // Listen for login/logout triggered by auth service
    window.addEventListener('synapse:auth', sync);
    return () => window.removeEventListener('synapse:auth', sync);
  }, [sync]);

  // Expose a setUser so auth service can notify context
  const value = { user, loading, _setUser: setUser };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
