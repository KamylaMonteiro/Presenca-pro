import React from 'react';
import Layout from '../components/Layout/Layout';
import { useData } from '../context/DataContext';
import { Users, GraduationCap, BarChart3, Medal, Loader } from 'lucide-react';
import { Link } from 'react-router-dom';
import AttendanceChart from '../components/Reports/AttendanceChart';
import AbsenteeRanking from '../components/Reports/AbsenteeRanking';

const DashboardCard: React.FC<{
  title: string;
  count: number;
  icon: React.ReactNode;
  bgGradient: string;
  path: string;
}> = ({ title, count, icon, bgGradient, path }) => {
  return (
    <Link to={path} className="block group">
      <div className={`${bgGradient} rounded-2xl shadow-soft transition-all duration-300 transform group-hover:-translate-y-1 group-hover:shadow-glow h-full border border-white/20 dark:border-white/10 relative overflow-hidden`}>
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-white/10 blur-2xl transform group-hover:scale-110 transition-transform duration-500 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -ml-8 -mb-8 w-24 h-24 rounded-full bg-black/5 blur-xl pointer-events-none"></div>
        
        <div className="relative z-10 p-5 sm:p-6 h-full flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <div className="text-white backdrop-blur-sm bg-white/20 p-3 rounded-xl shadow-sm border border-white/20">
              <div className="w-6 h-6 sm:w-8 sm:h-8">
                {icon}
              </div>
            </div>
            <div className="flex flex-col items-end">
              <p className="text-white/90 text-sm font-medium tracking-wide uppercase">{title}</p>
              <h3 className="text-white text-3xl sm:text-4xl font-bold tracking-tight mt-1 group-hover:scale-105 transition-transform origin-right">{count}</h3>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

const Dashboard: React.FC = () => {
  const { classes, students, loading } = useData();
  
  if (loading) {
    return (
      <Layout title="Dashboard">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="flex flex-col items-center p-8 glass-card rounded-2xl">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <div className="absolute inset-0 border-4 border-emerald-200 dark:border-emerald-900 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-sport-primary border-t-transparent rounded-full animate-spin"></div>
              <Loader className="w-6 h-6 text-sport-primary animate-pulse" />
            </div>
            <p className="text-slate-600 dark:text-slate-400 mt-4 font-medium animate-pulse">Carregando seus dados...</p>
          </div>
        </div>
      </Layout>
    );
  }
  
  const activeStudentsCount = students.filter(student => student.active).length;
  
  return (
    <Layout title="Dashboard Geral">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-8 max-w-5xl mx-auto">
        <DashboardCard 
          title="Total de Turmas"
          count={classes.length}
          icon={<Users className="w-full h-full" />}
          bgGradient="bg-gradient-to-br from-blue-500 via-blue-600 to-blue-800"
          path="/classes"
        />
        
        <DashboardCard 
          title="Alunos Ativos"
          count={activeStudentsCount}
          icon={<GraduationCap className="w-full h-full" />}
          bgGradient="bg-gradient-to-br from-blue-500 via-blue-600 to-blue-800"
          path="/students"
        />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 mt-10">
        <div className="glass-card rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-soft group">
          <div className="p-5 sm:p-6 border-b border-slate-200/50 dark:border-slate-700/50 bg-slate-50/50 dark:bg-slate-800/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 dark:bg-emerald-900/50 rounded-lg text-emerald-600 dark:text-emerald-400">
                <BarChart3 size={20} />
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                Estatísticas de Frequência
              </h3>
            </div>
          </div>
          <div className="p-5 sm:p-6">
            <AttendanceChart />
          </div>
        </div>

        <div className="glass-card rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-soft group">
          <div className="p-5 sm:p-6 border-b border-slate-200/50 dark:border-slate-700/50 bg-slate-50/50 dark:bg-slate-800/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-rose-100 dark:bg-rose-900/50 rounded-lg text-rose-600 dark:text-rose-400">
                <Medal size={20} />
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                Ranking de Faltas
              </h3>
            </div>
          </div>
          <div className="p-5 sm:p-6">
            <AbsenteeRanking />
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
