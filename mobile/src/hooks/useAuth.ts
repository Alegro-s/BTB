import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../services/supabase';
import * as SecureStore from 'expo-secure-store';

interface User {
  id: string;
  telegram_id?: number;
  email?: string;
  phone?: string;
  full_name: string;
  avatar_url?: string;
  role: 'barista' | 'user';
  experience_years: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (telegramId: number, userData?: any) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (data: Partial<User>) => Promise<void>;
  uploadAvatar?: (uri: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userId = await SecureStore.getItemAsync('user_id');
      if (userId) {
        const { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('id', userId)
          .single();
        
        if (!error && data) {
          setUser(data as User);
        }
      }
    } catch (err) {
      console.error('Failed to load user:', err);
    } finally {
      setLoading(false);
    }
  };

  const login = async (telegramId: number, userData?: any) => {
    try {
      setLoading(true);
      setError(null);
      
      const { data: existingUser, error: findError } = await supabase
        .from('users')
        .select('*')
        .eq('telegram_id', telegramId)
        .maybeSingle();
      
      if (findError && findError.code !== 'PGRST116') {
        throw findError;
      }
      
      let userDataResult;
      
      if (!existingUser) {
        const { data: newUser, error: createError } = await supabase
          .from('users')
          .insert({
            telegram_id: telegramId,
            full_name: userData?.full_name || 'Пользователь',
            role: userData?.role || 'user',
            experience_years: userData?.experience_years || 0,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .select()
          .single();
        
        if (createError) throw createError;
        userDataResult = newUser;
      } else {
        userDataResult = existingUser;
      }
      
      await SecureStore.setItemAsync('user_id', userDataResult.id);
      setUser(userDataResult as User);
      
    } catch (err: any) {
      setError(err.message || 'Ошибка входа');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await SecureStore.deleteItemAsync('user_id');
      setUser(null);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const updateUser = async (data: Partial<User>) => {
    if (!user) return;
    try {
      const { data: updated, error } = await supabase
        .from('users')
        .update({ 
          ...data, 
          updated_at: new Date().toISOString() 
        })
        .eq('id', user.id)
        .select()
        .single();
      
      if (error) throw error;
      setUser(updated as User);
    } catch (err: any) {
      setError(err.message || 'Ошибка обновления');
      throw err;
    }
  };

  const uploadAvatar = async (uri: string) => {
    if (!user) return;
    try {
      await updateUser({ avatar_url: uri });
    } catch (err: any) {
      setError(err.message || 'Ошибка загрузки аватара');
      throw err;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, login, logout, updateUser, uploadAvatar }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};