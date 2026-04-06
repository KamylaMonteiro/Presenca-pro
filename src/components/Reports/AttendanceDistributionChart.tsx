import React, { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useData } from '../../context/DataContext';
import { TimeFrame } from '../../types';
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear } from 'date-fns';
import { Filter, PieChart } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const AttendanceDistributionChart: React.FC = () => {
  const { classes, getActiveStudentsByClass, attendanceRecords } = useData();
  const [timeFrame, setTimeFrame] = useState<TimeFrame>('month');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedClassId, setSelectedClassId] = useState<string>('all');

  const createLocalDate = (dateString: string): Date => new Date(dateString + 'T00:00:00');
  const formatDateToString = (date: Date): string => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const getDateRange = () => {
    switch (timeFrame) {
      case 'day': return { start: formatDateToString(selectedDate), end: formatDateToString(selectedDate) };
      case 'week': return {
        start: formatDateToString(startOfWeek(selectedDate, { weekStartsOn: 1 })),
        end: formatDateToString(endOfWeek(selectedDate, { weekStartsOn: 1 }))
      };
      case 'month': return {
        start: formatDateToString(startOfMonth(selectedDate)),
        end: formatDateToString(endOfMonth(selectedDate))
      };
      case 'year': return {
        start: formatDateToString(startOfYear(selectedDate)),
        end: formatDateToString(endOfYear(selectedDate))
      };
      default: return { start: formatDateToString(new Date()), end: formatDateToString(new Date()) };
    }
  };

  const { start, end } = getDateRange();
  let totalPresencas = 0;
  let totalFaltas = 0;
  let totalJustificadas = 0;

  const filteredClasses = selectedClassId === 'all' ? classes : classes.filter(c => c.id === selectedClassId);

  filteredClasses.forEach((cls) => {
    const students = getActiveStudentsByClass(cls.id);
    const studentIds = students.map(s => s.id);
    const classRecords = attendanceRecords.filter(
      (r) => studentIds.includes(r.studentId) && r.date >= start && r.date <= end
    );

    totalPresencas += classRecords.filter((r) => r.status === 'present').length;
    totalJustificadas += classRecords.filter((r) => r.status === 'justified').length;
    totalFaltas += classRecords.length - (classRecords.filter(r => r.status === 'present').length + classRecords.filter(r => r.status === 'justified').length);
  });

  const total = totalPresencas + totalFaltas + totalJustificadas;

  const data = {
    labels: ['Frequência Geral (Volume)'],
    datasets: [
      {
        label: 'Presenças',
        data: [totalPresencas],
        backgroundColor: '#2563eb',
        borderRadius: 4,
      },
      {
        label: 'Faltas',
        data: [totalFaltas],
        backgroundColor: '#ef4444',
        borderRadius: 4,
      },
      {
        label: 'Justificadas',
        data: [totalJustificadas],
        backgroundColor: '#eab308',
        borderRadius: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: { font: { weight: 500 as any }, padding: 20, usePointStyle: true },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        padding: 12,
        cornerRadius: 8,
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { font: { size: 11 }, color: '#64748b' },
        grid: { color: 'rgba(226, 232, 240, 0.5)' },
      },
      x: {
        ticks: { font: { size: 11 }, color: '#64748b' },
        grid: { display: false }
      }
    }
  };

  const getDateInput = () => {
    const className = "px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-colors";
    
    switch (timeFrame) {
      case 'day':
        return <input type="date" value={formatDateToString(selectedDate)} onChange={(e) => e.target.value && setSelectedDate(createLocalDate(e.target.value))} className={className} />;
      case 'month':
        return <input type="month" value={`${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}`} onChange={(e) => {
          if (!e.target.value) return;
          const [y, m] = e.target.value.split('-');
          setSelectedDate(new Date(parseInt(y), parseInt(m) - 1, 1));
        }} className={className} />;
      case 'year':
        return (
          <select value={selectedDate.getFullYear()} onChange={(e) => setSelectedDate(new Date(parseInt(e.target.value), 0, 1))} className={className}>
            {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 5 + i).map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        );
      default: return null;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 transition-all duration-200 overflow-hidden">
      <div className="p-6 border-b border-slate-100 dark:border-slate-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg">
              <PieChart className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Distribuição de Presença</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Volume total por categoria</p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-700">
              <Filter className="w-4 h-4 text-slate-400" />
              <select 
                value={selectedClassId} 
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="bg-transparent text-sm text-slate-600 dark:text-slate-300 focus:outline-none border-none p-0"
              >
                <option value="all">Todas</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            
            <select
              value={timeFrame}
              onChange={(e) => setTimeFrame(e.target.value as TimeFrame)}
              className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-300 focus:outline-none"
            >
              <option value="day">Diário</option>
              {/* Semana removida aqui para simplificar ou pode adicionar back se quiser */}
              <option value="month">Mensal</option>
              <option value="year">Anual</option>
            </select>
            
            {getDateInput()}
          </div>
        </div>
      </div>

      <div className="p-6">
        {total > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="md:col-span-3 h-[300px]">
              <Bar data={data} options={options} />
            </div>
            <div className="flex flex-col justify-center gap-4">
              <div className="p-4 bg-emerald-50/50 dark:bg-emerald-900/10 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mb-1 uppercase tracking-wider">Presenças</p>
                <p className="text-2xl font-bold text-slate-800 dark:text-white">{totalPresencas}</p>
                <p className="text-xs text-slate-500 mt-1">{Math.round((totalPresencas / total) * 100)}% do total</p>
              </div>
              <div className="p-4 bg-red-50/50 dark:bg-red-900/10 rounded-xl border border-red-100 dark:border-red-900/30">
                <p className="text-xs text-red-600 dark:text-red-400 font-medium mb-1 uppercase tracking-wider">Faltas</p>
                <p className="text-2xl font-bold text-slate-800 dark:text-white">{totalFaltas}</p>
                <p className="text-xs text-slate-500 mt-1">{Math.round((totalFaltas / total) * 100)}% do total</p>
              </div>
              <div className="p-4 bg-amber-50/50 dark:bg-amber-900/10 rounded-xl border border-amber-100 dark:border-amber-900/30">
                <p className="text-xs text-amber-600 dark:text-amber-400 font-medium mb-1 uppercase tracking-wider">Justificadas</p>
                <p className="text-2xl font-bold text-slate-800 dark:text-white">{totalJustificadas}</p>
                <p className="text-xs text-slate-500 mt-1">{Math.round((totalJustificadas / total) * 100)}% do total</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center text-slate-400">
            <PieChart className="w-12 h-12 mb-3 opacity-20" />
            <p className="text-sm">Não há registros para este filtro</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceDistributionChart;
