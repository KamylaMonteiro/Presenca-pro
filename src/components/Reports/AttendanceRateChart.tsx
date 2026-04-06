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
import { BarChart3, TrendingUp, Filter } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const AttendanceRateChart: React.FC = () => {
  const { classes, getActiveStudentsByClass, attendanceRecords } = useData();
  const [timeFrame, setTimeFrame] = useState<TimeFrame>('month');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedClassId, setSelectedClassId] = useState<string>('all');

  // Função para criar data local
  const createLocalDate = (dateString: string): Date => {
    return new Date(dateString + 'T00:00:00');
  };

  // Função para formatar data para string yyyy-MM-dd
  const formatDateToString = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Função para obter o número da semana ISO
  const getISOWeek = (date: Date): number => {
    const tempDate = new Date(date.getTime());
    tempDate.setHours(0, 0, 0, 0);
    tempDate.setDate(tempDate.getDate() + 3 - (tempDate.getDay() + 6) % 7);
    const week1 = new Date(tempDate.getFullYear(), 0, 4);
    return 1 + Math.round(((tempDate.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
  };

  const getDateRange = () => {
    switch (timeFrame) {
      case 'day':
        return { start: formatDateToString(selectedDate), end: formatDateToString(selectedDate) };
      case 'week':
        return {
          start: formatDateToString(startOfWeek(selectedDate, { weekStartsOn: 1 })),
          end: formatDateToString(endOfWeek(selectedDate, { weekStartsOn: 1 }))
        };
      case 'month':
        return {
          start: formatDateToString(startOfMonth(selectedDate)),
          end: formatDateToString(endOfMonth(selectedDate))
        };
      case 'year':
        return {
          start: formatDateToString(startOfYear(selectedDate)),
          end: formatDateToString(endOfYear(selectedDate))
        };
      default:
        return { start: formatDateToString(new Date()), end: formatDateToString(new Date()) };
    }
  };

  const { start, end } = getDateRange();
  const labels: string[] = [];
  const presenteData: number[] = [];
  const ausenteData: number[] = [];
  const justificadaData: number[] = [];

  const filteredClasses = selectedClassId === 'all' ? classes : classes.filter(c => c.id === selectedClassId);

  filteredClasses.forEach((cls) => {
    const students = getActiveStudentsByClass(cls.id);
    const studentIds = students.map(s => s.id);
    const classRecords = attendanceRecords.filter(
      (r) => studentIds.includes(r.studentId) && r.date >= start && r.date <= end
    );

    const total = classRecords.length;
    const presentes = classRecords.filter((r) => r.status === 'present').length;
    const justificadas = classRecords.filter((r) => r.status === 'justified').length;
    const ausentes = total - presentes - justificadas;

    if (total > 0) {
      labels.push(cls.name);
      presenteData.push(Math.round(((presentes / total) * 100) * 10) / 10);
      ausenteData.push(Math.round(((ausentes / total) * 100) * 10) / 10);
      justificadaData.push(Math.round(((justificadas / total) * 100) * 10) / 10);
    }
  });

  const data = {
    labels,
    datasets: [
      {
        label: 'Presença',
        data: presenteData,
        backgroundColor: '#2563eb',
        borderColor: '#1d4ed8',
        borderWidth: 1,
        borderRadius: 4,
      },
      {
        label: 'Ausência',
        data: ausenteData,
        backgroundColor: '#ef4444',
        borderColor: '#b91c1c',
        borderWidth: 1,
        borderRadius: 4,
      },
      {
        label: 'Justificada',
        data: justificadaData,
        backgroundColor: '#eab308',
        borderColor: '#a16207',
        borderWidth: 1,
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
        labels: {
          usePointStyle: true,
          padding: 20,
          font: { size: 12, weight: 500 as any },
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (context: any) => `${context.dataset.label}: ${context.parsed.y}%`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 11 }, color: '#64748b' },
      },
      y: {
        beginAtZero: true,
        max: 100,
        ticks: {
          callback: (value: any) => `${value}%`,
          font: { size: 11 },
          color: '#64748b',
        },
        grid: { color: 'rgba(226, 232, 240, 0.5)' },
      },
    },
  };

  const handleDateChange = (value: string) => {
    if (!value) return;
    const date = createLocalDate(value);
    if (!isNaN(date.getTime())) setSelectedDate(date);
  };

  const getDateInput = () => {
    switch (timeFrame) {
      case 'day':
        return (
          <input
            type="date"
            value={formatDateToString(selectedDate)}
            onChange={(e) => handleDateChange(e.target.value)}
            className="px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        );
      case 'week':
        const weekStr = `${selectedDate.getFullYear()}-W${String(getISOWeek(selectedDate)).padStart(2, '0')}`;
        return (
          <input
            type="week"
            value={weekStr}
            onChange={(e) => {
              if (!e.target.value) return;
              const [y, w] = e.target.value.split('-W');
              const d = new Date(parseInt(y), 0, 4);
              d.setDate(d.getDate() - (d.getDay() || 7) + 1 + (parseInt(w) - 1) * 7);
              setSelectedDate(d);
            }}
            className="px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        );
      case 'month':
        return (
          <input
            type="month"
            value={`${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}`}
            onChange={(e) => {
              if (!e.target.value) return;
              const [y, m] = e.target.value.split('-');
              setSelectedDate(new Date(parseInt(y), parseInt(m) - 1, 1));
            }}
            className="px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        );
      case 'year':
        return (
          <select
            value={selectedDate.getFullYear()}
            onChange={(e) => setSelectedDate(new Date(parseInt(e.target.value), 0, 1))}
            className="px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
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
              <BarChart3 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Taxa de Presença por Turma</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Visão comparativa de frequência</p>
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
              <option value="day">Dia</option>
              <option value="week">Semana</option>
              <option value="month">Mês</option>
              <option value="year">Ano</option>
            </select>
            
            {getDateInput()}
          </div>
        </div>
      </div>

      <div className="p-6">
        {labels.length > 0 ? (
          <div className="h-[350px] w-full">
            <Bar data={data} options={options} />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center text-slate-400">
            <TrendingUp className="w-12 h-12 mb-3 opacity-20" />
            <p className="text-sm">Nenhum dado para este período</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceRateChart;
