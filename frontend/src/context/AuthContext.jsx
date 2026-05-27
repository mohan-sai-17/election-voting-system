import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('evs_token');
    const stored = localStorage.getItem('evs_user');
    if (token && stored) {
      setUser({ token, ...JSON.parse(stored) });
    }
  }, []);

  const login = ({ token, user: userData }) => {
    localStorage.setItem('evs_token', token);
    localStorage.setItem('evs_user', JSON.stringify(userData));
    setUser({ token, ...userData });
  };

  const logout = () => {
    localStorage.removeItem('evs_token');
    localStorage.removeItem('evs_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
