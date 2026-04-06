import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '../lib/supabase';

type ThemePreference = 'light' | 'dark' | 'system';

interface ThemeContextType {
  isDarkMode: boolean;
  themePreference: ThemePreference;
  toggleDarkMode: () => void;
  setThemePreference: (preference: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>('system');
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Função para determinar se deve usar modo escuro baseado na preferência
  const shouldUseDarkMode = (preference: ThemePreference): boolean => {
    switch (preference) {
      case 'dark':
        return true;
      case 'light':
        return false;
      case 'system':
      default:
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
  };

  // Carregar preferência do usuário do banco de dados
  useEffect(() => {
    const loadUserThemePreference = async () => {
      if (!user?.id) {
        // Se não há usuário logado, usar preferência do sistema
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        setIsDarkMode(systemPrefersDark);
        setThemePreferenceState('system');
        return;
      }

      try {
        const { data, error } = await supabase
          .from('users')
          .select('theme_preference')
          .eq('id', user.id)
          .single();

        if (error) {
          console.error('Error loading theme preference:', error);
          // Fallback para preferência do sistema
          const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
          setIsDarkMode(systemPrefersDark);
          setThemePreferenceState('system');
          return;
        }

        const preference = (data?.theme_preference as ThemePreference) || 'system';
        setThemePreferenceState(preference);
        setIsDarkMode(shouldUseDarkMode(preference));
      } catch (error) {
        console.error('Error loading theme preference:', error);
        // Fallback para preferência do sistema
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        setIsDarkMode(systemPrefersDark);
        setThemePreferenceState('system');
      }
    };

    loadUserThemePreference();
  }, [user?.id]);

  // Aplicar tema ao DOM
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Escutar mudanças na preferência do sistema quando a preferência for 'system'
  useEffect(() => {
    if (themePreference === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = (e: MediaQueryListEvent) => {
        setIsDarkMode(e.matches);
      };

      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [themePreference]);

  const setThemePreference = async (preference: ThemePreference) => {
    if (!user?.id) {
      // Se não há usuário logado, apenas aplicar localmente
      setThemePreferenceState(preference);
      setIsDarkMode(shouldUseDarkMode(preference));
      return;
    }

    try {
      // Salvar no banco de dados
      const { error } = await supabase
        .from('users')
        .update({ theme_preference: preference })
        .eq('id', user.id);

      if (error) {
        console.error('Error saving theme preference:', error);
        return;
      }

      // Atualizar estado local
      setThemePreferenceState(preference);
      setIsDarkMode(shouldUseDarkMode(preference));
    } catch (error) {
      console.error('Error saving theme preference:', error);
    }
  };

  const toggleDarkMode = () => {
    const newPreference: ThemePreference = isDarkMode ? 'light' : 'dark';
    setThemePreference(newPreference);
  };

  return (
    <ThemeContext.Provider value={{ 
      isDarkMode, 
      themePreference, 
      toggleDarkMode, 
      setThemePreference 
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
