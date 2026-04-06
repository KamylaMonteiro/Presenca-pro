import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string, document: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleAuthError = async (error: any) => {
      if (
        error?.message?.includes('refresh_token_not_found') ||
        error?.message?.includes('Invalid Refresh Token')
      ) {
        await signOut();

        // Only clear Supabase tokens
        Object.keys(localStorage).forEach((key) => {
          if (key.startsWith('sb-')) {
            localStorage.removeItem(key);
          }
        });

        setUser(null);
        window.location.href = '/login';
      }
    };

    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
        handleAuthError(error);
      } else {
        setUser(session?.user ?? null);
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, fullName: string, document: string) => {
    try {
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName, document },
        },
      });

      if (signUpError) {
        if (signUpError.status === 409 || signUpError.message.includes('already registered')) {
          throw new Error('Esse e-mail já está em uso. Faça login ou use outro.');
        }
        throw signUpError;
      }

      const userId = authData.user?.id;
      if (!userId) throw new Error('Erro ao obter ID do usuário após o cadastro.');

      const { data: existingProfile, error: checkError } = await supabase
        .from('users')
        .select('id')
        .eq('id', userId)
        .maybeSingle();

      if (checkError && !checkError.message.includes('No rows found')) {
        throw checkError;
      }

      if (!existingProfile) {
        const { error: insertError } = await supabase
          .from('users')
          .insert([
            {
              id: userId,
              full_name: fullName,
              email,
              document,
            },
          ]);

        if (insertError) {
          await supabase.auth.admin.deleteUser(userId);
          throw insertError;
        }
      }
    } catch (error: any) {
      throw new Error(error.message || 'Erro ao cadastrar usuário.');
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      // Clear only Supabase tokens
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith('sb-')) {
          localStorage.removeItem(key);
        }
      });

      const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) throw new Error('Erro ao fazer login. Verifique e-mail e senha.');

      const userId = authData.user?.id;
      if (!userId) throw new Error('ID do usuário não encontrado após login.');

      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('email', authData.user.email)
        .maybeSingle();

      if (profileError) {
        throw new Error('Erro ao verificar o perfil do usuário.');
      }

      if (!profile) {
        const userData = authData.user.user_metadata;
        const { error: insertError } = await supabase.from('users').insert([
          {
            id: userId,
            full_name: userData.full_name,
            email: authData.user.email,
            document: userData.document,
          },
        ]);

        if (insertError) {
          console.error('Erro ao criar o perfil:', insertError.message);
          throw new Error('Erro ao criar o perfil do usuário.');
        }
      }
    } catch (error: any) {
      throw new Error(error.message || 'Erro ao fazer login.');
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    setUser(null);

    // Clear only Supabase tokens
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith('sb-')) {
        localStorage.removeItem(key);
      }
    });

    window.location.href = '/login';

    if (error) throw error;
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) throw error;
  };

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut, resetPassword }}>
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
