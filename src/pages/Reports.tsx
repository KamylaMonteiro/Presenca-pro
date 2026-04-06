import { Medal } from 'lucide-react';
import AttendanceRateChart from '../components/Reports/AttendanceRateChart';
import React from 'react';
import Layout from '../components/Layout/Layout';
import StudentAttendanceHistory from '../components/Reports/StudentAttendanceHistory';
import AbsenteeRanking from '../components/Reports/AbsenteeRanking';
import AttendanceDistributionChart from '../components/Reports/AttendanceDistributionChart';

const Reports: React.FC = () => {
  return (
    <Layout title="Relatórios de Frequência">
      <div className="grid grid-cols-1 xl:grid-cols-1 gap-6 mb-6">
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
      
      <div className="mb-6">
        <AttendanceDistributionChart />
      </div>
      
      <div className="mb-6">
        <StudentAttendanceHistory />
      </div>

      <div className="mb-6">
        <AttendanceRateChart />
      </div>
    </Layout>
  );
};

export default Reports;
