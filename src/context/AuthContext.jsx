import { createContext, useContext, useEffect, useState } from 'react';
import {
  fetchUserProfile,
  loginUser,
  logoutUser,
  registerUser,
  updateUserProfile,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        const data = await fetchUserProfile();
        if (isMounted && data.user) {
          setUser(data.user);
          setToken(data.token || null);
        }
      } catch {
        if (isMounted) {
          setUser(null);
          setToken(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  async function login(credentials) {
    const data = await loginUser(credentials);
    setUser(data.user);
    setToken(data.token);
    return data.user;
  }

  async function register(formData) {
    const data = await registerUser(formData);
    setUser(data.user);
    setToken(data.token);
    return data.user;
  }

  async function logout() {
    try {
      await logoutUser(token);
    } catch {
      // Clear local auth state even if network call fails
    }
    setUser(null);
    setToken(null);
  }

  async function updateProfile(profileData) {
    const data = await updateUserProfile(token, profileData);
    setUser(data.user);
    if (data.token) {
      setToken(data.token);
    }
    return data.user;
  }

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
