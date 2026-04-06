import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Users, GraduationCap, ClipboardCheck, BarChart3, Home, LogOut, UserSquare2, TrendingUp, Sun, Moon, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const Navbar: React.FC = () => {
  const { signOut } = useAuth();
  const { isDarkMode, toggleDarkMode, themePreference } = useTheme();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const navItems = [
    { path: '/', icon: <Home size={18} />, label: 'Dashboard' },
    { path: '/classes', icon: <Users size={18} />, label: 'Turmas' },
    { path: '/students', icon: <GraduationCap size={18} />, label: 'Alunos' },
    { path: '/attendance', icon: <ClipboardCheck size={18} />, label: 'Presença' },
    { path: '/reports', icon: <BarChart3 size={18} />, label: 'Relatórios' },
    { path: '/student-profiles', icon: <UserSquare2 size={18} />, label: 'Perfis' },
    { path: '/churn-analytics', icon: <TrendingUp size={18} />, label: 'Churn' },
  ];

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };
  
  return (
    <nav className="sticky top-0 z-50 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <span className="text-xl font-bold text-slate-900 dark:text-white">
              Presença Pro
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center px-4 py-2 rounded-md transition-colors duration-200 whitespace-nowrap text-sm font-medium ${
                    isActive
                      ? 'text-sport-primary bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-900/20'
                      : 'text-slate-600 hover:text-sport-primary hover:bg-slate-50 dark:text-slate-300 dark:hover:text-emerald-400 dark:hover:bg-slate-800'
                  }`
                }
              >
                <span className="mr-2">{item.icon}</span>
                <span className="hidden lg:block">{item.label}</span>
              </NavLink>
            ))}
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center space-x-2">
            <button
              onClick={toggleDarkMode}
              className="p-2 text-slate-500 hover:text-sport-primary hover:bg-slate-50 dark:text-slate-400 dark:hover:text-emerald-400 dark:hover:bg-slate-800 rounded-md transition-colors duration-200"
              title={`Tema atual: ${themePreference === 'system' ? 'Sistema' : themePreference === 'dark' ? 'Escuro' : 'Claro'}`}
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-2"></div>
            <button
              onClick={handleLogout}
              className="flex items-center px-4 py-2 text-sm font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 dark:text-slate-300 dark:hover:text-red-400 dark:hover:bg-red-900/20 rounded-md transition-colors duration-200"
            >
              <LogOut size={18} className="mr-2" />
              <span>Sair</span>
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-2">
            <button
              onClick={toggleDarkMode}
              className="p-2 text-slate-500 hover:text-sport-primary hover:bg-slate-50 dark:text-slate-400 dark:hover:text-emerald-400 dark:hover:bg-slate-800 rounded-md transition-colors duration-200"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button
              onClick={toggleMobileMenu}
              className="p-2 text-slate-500 hover:text-sport-primary hover:bg-slate-50 dark:text-slate-400 dark:hover:text-emerald-400 dark:hover:bg-slate-800 rounded-md transition-colors duration-200"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className={`md:hidden overflow-hidden transition-all duration-300 ${isMobileMenuOpen ? 'max-h-96 pb-4' : 'max-h-0'}`}>
          <div className="px-2 pt-2 space-y-1 border-t border-slate-200 dark:border-slate-800">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  `flex items-center px-4 py-3 rounded-md text-base font-medium transition-colors duration-200 ${
                    isActive
                      ? 'text-sport-primary bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-900/20'
                      : 'text-slate-600 hover:text-sport-primary hover:bg-slate-50 dark:text-slate-300 dark:hover:text-emerald-400 dark:hover:bg-slate-800'
                  }`
                }
              >
                <span className="mr-3">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-3 text-slate-600 hover:text-red-600 hover:bg-red-50 dark:text-slate-300 dark:hover:text-red-400 dark:hover:bg-red-900/20 rounded-md transition-colors duration-200 text-base font-medium mt-2"
            >
              <LogOut size={20} className="mr-3" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
