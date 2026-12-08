import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [customer, setCustomer] = useState(() => {
    const stored = localStorage.getItem('sp_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('sp_token'));
  const [role, setRole] = useState(() => {
    const stored = localStorage.getItem('sp_user');
    return stored ? JSON.parse(stored).role : null;
  });

  const login = (userData, jwt) => {
    setCustomer(userData);
    setToken(jwt);
    setRole(userData.role);
    localStorage.setItem('sp_user', JSON.stringify(userData));
    localStorage.setItem('sp_token', jwt);
  };

  const logout = () => {
    setCustomer(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem('sp_user');
    localStorage.removeItem('sp_token');
  };

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
