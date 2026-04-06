import React from 'react';
import Layout from '../components/Layout/Layout';
import ChurnRetentionChart from '../components/Reports/ChurnRetentionChart';

const ChurnAnalytics: React.FC = () => {
  return (
    <Layout title="Análise de Churn">
      <div className="space-y-6">
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 border border-slate-200 dark:border-slate-700 transition-colors duration-200">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">
            Taxa de Retenção e Churn
          </h2>
          <ChurnRetentionChart />
        </div>
      </div>
    </Layout>
  );
};

export default ChurnAnalytics;
