import React from 'react';
import Navbar from './Navbar';

interface LayoutProps {
  children: React.ReactNode;
  title: string;
}

const Layout: React.FC<LayoutProps> = ({ children, title }) => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col font-sans transition-colors duration-200">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in relative z-10">
        <div className="mb-6 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            {title}
          </h1>
        </div>
        <div className="animate-slide-up">
          {children}
        </div>
      </main>
      <footer className="bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 py-6 mt-auto transition-colors duration-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center text-slate-500 dark:text-slate-400 text-sm">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="font-medium">
              &copy; {new Date().getFullYear()} <span className="text-sport-primary dark:text-emerald-400">Presença Pro</span> - Sistema de Controle de Frequência
            </div>
            <div className="flex flex-col md:flex-row md:items-center gap-4 text-xs">
              <div className="font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px]">
                Suporte Técnico
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6">
                <a 
                  href="mailto:telas14@outlook.com" 
                  className="text-slate-600 dark:text-slate-400 hover:text-sport-primary dark:hover:text-emerald-400 transition-colors duration-200 flex items-center gap-1.5 font-medium"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  telas14@outlook.com
                </a>
                <a 
                  href="tel:+5565996158309" 
                  className="text-slate-600 dark:text-slate-400 hover:text-sport-secondary dark:hover:text-emerald-400 transition-colors duration-200 flex items-center gap-1.5 font-medium"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  (65) 99615-8309
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
