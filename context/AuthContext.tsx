import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AuthContextType } from '../types';
import { 
  signUp, 
  signIn, 
  signOut, 
  getCurrentUser, 
  getUserProfile, 
  updateUserProfile 
} from '../services/authService';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  // 🔄 Load Supabase session on startup
  useEffect(() => {
    const loadUser = async () => {
      const supabaseUser = await getCurrentUser();
      if (supabaseUser) {
        const profile = await getUserProfile(supabaseUser.id);
        if (profile.success) {
          setUser(profile.profile);
        }
      }
    };
    loadUser();
  }, []);

  // 🔐 Login
  const login = async (email: string, password: string) => {
    const result = await signIn({ email, password });

    if (result.success && result.user) {
      const profile = await getUserProfile(result.user.id);
      if (profile.success) {
        setUser(profile.profile);
        return { success: true };
      }
    }

    return { success: false, error: result.error };
  };

  // 🆕 Register
  const register = async (data: {
    email: string;
    password: string;
    fullName: string;
    companyName?: string;
  }) => {
    const result = await signUp(data);

    if (result.success && result.user) {
      const profile = await getUserProfile(result.user.id);
      if (profile.success) {
        setUser(profile.profile);
      }
      return { success: true };
    }

    return { success: false, error: result.error };
  };

  // 🚪 Logout
  const logout = async () => {
    await signOut();
    setUser(null);
  };

  // 🔄 Update profile
  const updateUser = async (updates: Partial<User>) => {
    if (!user) return;

    const result = await updateUserProfile(user.id, updates);
    if (result.success) {
      setUser(result.profile);
    }
  };

  // 👑 Update subscription (Pro upgrade)
  const updateSubscription = (status: 'inactive' | 'pro' | 'enterprise') => {
    if (user) {
      setUser({ ...user, subscription_status: status });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        updateUser,
        updateSubscription,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin'
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
