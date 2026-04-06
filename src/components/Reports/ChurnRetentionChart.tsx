import React, { useState, useEffect, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useData } from '../../context/DataContext';
import { ChurnData, TimeFrame } from '../../types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const ChurnRetentionChart: React.FC = () => {
  const { getChurnData, classes, students } = useData();
  const [timeFrame, setTimeFrame] = useState<TimeFrame>('month');
  const [selectedClassId, setSelectedClassId] = useState<string>('all');
  const [data, setData] = useState<ChurnData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Atualização automática dos dados
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const churnData = getChurnData(timeFrame, selectedClassId);
        
        // Validação dos dados
        if (!churnData || !Array.isArray(churnData)) {
          setData([]);
          return;
        }
        
        // Filtrar dados válidos
        const validData = churnData.filter(d => 
          d && 
          typeof d.retentionRate === 'number' && 
          typeof d.churnRate === 'number' &&
          !isNaN(d.retentionRate) &&
          !isNaN(d.churnRate)
        );
        
        setData(validData);
      } catch (err) {
        setError('Erro ao carregar dados do gráfico');
        console.error('Erro no ChurnRetentionChart:', err);
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [timeFrame, selectedClassId, getChurnData, students]);

  // Recalcular dados quando houver mudanças
  const chartData = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        labels: [],
        datasets: [
          {
            label: 'Taxa de Retenção',
            data: [],
            backgroundColor: 'rgba(34, 197, 94, 0.8)',
            borderColor: 'rgb(34, 197, 94)',
            borderWidth: 1,
          },
          {
            label: 'Taxa de Churn',
            data: [],
            backgroundColor: 'rgba(239, 68, 68, 0.8)',
            borderColor: 'rgb(239, 68, 68)',
            borderWidth: 1,
          },
        ],
      };
    }

    return {
      labels: data.map(d => d.period || 'N/A'),
      datasets: [
        {
          label: 'Taxa de Retenção (%)',
          data: data.map(d => Math.round((d.retentionRate || 0) * 100) / 100),
          backgroundColor: 'rgba(34, 197, 94, 0.8)',
          borderColor: 'rgb(34, 197, 94)',
          borderWidth: 1,
          yAxisID: 'y',
        },
        {
          label: 'Taxa de Churn (%)',
          data: data.map(d => Math.round((d.churnRate || 0) * 100) / 100),
          backgroundColor: 'rgba(239, 68, 68, 0.8)',
          borderColor: 'rgb(239, 68, 68)',
          borderWidth: 1,
          yAxisID: 'y',
        },
      ],
    };
  }, [data]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
        },
      },
      title: {
        display: true,
        text: 'Taxa de Retenção e Churn por Período',
        font: {
          size: 16,
          weight: 'bold' as const,
        },
        padding: 20,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const label = context.dataset.label || '';
            const value = context.parsed.y || 0;
            return `${label}: ${value.toFixed(1)}%`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          maxRotation: 45,
        },
      },
      y: {
        beginAtZero: true,
        max: 100,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        ticks: {
          callback: (value: any) => `${value}%`,
          stepSize: 10,
        },
        title: {
          display: true,
          text: 'Percentual (%)',
          font: {
            weight: 'bold' as const,
          },
        },
      },
    },
  }), [] as any);

  // Gráfico
  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 border border-slate-200 dark:border-slate-700 transition-colors duration-200">
      <div className="flex flex-wrap gap-4 mb-6">
        <select
          value={timeFrame}
          onChange={(e) => setTimeFrame(e.target.value as TimeFrame)}
          className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
          disabled={loading}
        >
          <option value="month">Mensal</option>
          <option value="year">Anual</option>
        </select>

        <select
          value={selectedClassId}
          onChange={(e) => setSelectedClassId(e.target.value)}
          className="px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
          disabled={loading}
        >
          <option value="all">Todas as Turmas</option>
          {classes && classes.map(cls => (
            <option key={cls.id} value={cls.id}>{cls.name}</option>
          ))}
        </select>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
          <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
        </div>
      )}

      <div className="h-80 relative">
        {loading && (
          <div className="absolute inset-0 bg-white/75 dark:bg-slate-800/75 flex items-center justify-center z-10 backdrop-blur-sm rounded-lg">
            <div className="text-center">
              <div className="animate-spin h-8 w-8 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto mb-2"></div>
              <p className="text-slate-600 dark:text-slate-400">Carregando dados...</p>
            </div>
          </div>
        )}
        
        {!loading && data.length === 0 && !error && (
          <div className="h-full flex items-center justify-center text-slate-500 dark:text-slate-400 border border-dashed border-slate-300 dark:border-slate-600 rounded-lg">
            <div className="text-center">
              <svg className="w-12 h-12 mx-auto mb-4 text-slate-400 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <p>Nenhum dado disponível para o período selecionado</p>
            </div>
          </div>
        )}
        
        {!loading && data.length > 0 && (
          <Bar data={chartData} options={options} />
        )}
      </div>

      {/* Resumo dos dados */}
      {!loading && data.length > 0 && (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="bg-emerald-50 dark:bg-emerald-900/20 p-3 rounded-lg border border-emerald-100 dark:border-emerald-800/50">
            <p className="font-semibold text-emerald-800 dark:text-emerald-400">Retenção Média</p>
            <p className="text-emerald-600 dark:text-emerald-500 text-lg font-bold">
              {(data.reduce((acc, d) => acc + (d.retentionRate || 0), 0) / data.length).toFixed(1)}%
            </p>
          </div>
          <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-100 dark:border-red-800/50">
            <p className="font-semibold text-red-800 dark:text-red-400">Churn Médio</p>
            <p className="text-red-600 dark:text-red-500 text-lg font-bold">
              {(data.reduce((acc, d) => acc + (d.churnRate || 0), 0) / data.length).toFixed(1)}%
            </p>
          </div>
          <div className="bg-emerald-50 dark:bg-emerald-900/20 p-3 rounded-lg border border-emerald-100 dark:border-emerald-800/50">
            <p className="font-semibold text-emerald-800 dark:text-emerald-400">Períodos</p>
            <p className="text-emerald-600 dark:text-emerald-500 text-lg font-bold">{data.length}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChurnRetentionChart;
