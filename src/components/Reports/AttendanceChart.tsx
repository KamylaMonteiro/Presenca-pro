import React, { useState, useEffect } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import { useData } from '../../context/DataContext';
import { Calendar } from 'lucide-react';
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear } from 'date-fns';

ChartJS.register(ArcElement, Tooltip, Legend);

const AttendanceChart: React.FC = () => {
  const { students, classes, attendanceRecords } = useData();
  const [timeFrame, setTimeFrame] = useState<'day' | 'week' | 'month' | 'year'>('month');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedClassId, setSelectedClassId] = useState<string>('all');
  
  const [totalData, setTotalData] = useState({
    present: 0,
    absent: 0,
    justified: 0
  });

  // Função para criar data local sem problemas de fuso horário
  const createLocalDate = (dateString: string): Date => {
    const date = new Date(dateString + 'T00:00:00');
    return date;
  };

  // Função para formatar data para string no formato yyyy-MM-dd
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
        return {
          start: formatDateToString(selectedDate),
          end: formatDateToString(selectedDate)
        };
      case 'week':
        const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
        const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 1 });
        return {
          start: formatDateToString(weekStart),
          end: formatDateToString(weekEnd)
        };
      case 'month':
        const monthStart = startOfMonth(selectedDate);
        const monthEnd = endOfMonth(selectedDate);
        return {
          start: formatDateToString(monthStart),
          end: formatDateToString(monthEnd)
        };
      case 'year':
        const yearStart = startOfYear(selectedDate);
        const yearEnd = endOfYear(selectedDate);
        return {
          start: formatDateToString(yearStart),
          end: formatDateToString(yearEnd)
        };
      default:
        return {
          start: formatDateToString(new Date()),
          end: formatDateToString(new Date())
        };
    }
  };
  
  useEffect(() => {
    const { start, end } = getDateRange();
    
    // Obter IDs dos alunos que estão ATUALMENTE na turma selecionada E ATIVOS
    let currentStudentIds: string[] = [];
    
    if (selectedClassId === 'all') {
      // Se "todas as turmas" estiver selecionado, incluir apenas alunos ativos
      currentStudentIds = students
        .filter(student => student.active)
        .map(student => student.id);
    } else {
      // Filtrar apenas alunos que estão ATUALMENTE na turma selecionada E ATIVOS
      currentStudentIds = students
        .filter(student => student.classId === selectedClassId && student.active)
        .map(student => student.id);
    }
    
    // Filter records for the selected date range AND active students currently in the selected class
    const filteredRecords = attendanceRecords.filter(record => {
      const isInDateRange = record.date >= start && record.date <= end;
      const isCurrentStudent = currentStudentIds.includes(record.studentId);
      
      // IMPORTANTE: Agora filtramos por alunos ativos e atuais da turma, não pela classId do registro
      return isInDateRange && isCurrentStudent;
    });

    // Calculate totals from filtered records
    const present = filteredRecords.filter(r => r.status === 'present').length;
    const absent = filteredRecords.filter(r => r.status === 'absent').length;
    const justified = filteredRecords.filter(r => r.status === 'justified').length;
    
    setTotalData({ present, absent, justified });
  }, [timeFrame, selectedDate, selectedClassId, students, attendanceRecords]);
  
  const pieData = {
    labels: ['Presentes', 'Ausentes', 'Justificados'],
    datasets: [
      {
        data: [totalData.present, totalData.absent, totalData.justified],
        backgroundColor: [
          'rgba(16, 185, 129, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(245, 158, 11, 0.8)',
        ],
        borderColor: [
          'rgba(16, 185, 129, 1)',
          'rgba(239, 68, 68, 1)',
          'rgba(245, 158, 11, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };
  
  const pieOptions = {
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#ffffff', // Texto da legenda em branco
          font: {
            size: 14
          }
        }
      },
      title: {
        display: true,
        text: 'Distribuição de Frequência',
        color: '#ffffff', // Título em branco
        font: {
          size: 16,
          weight: 'bold' as const
        }
      },
    },
    maintainAspectRatio: false,
  };
  
  const noDataAvailable = totalData.present === 0 && totalData.absent === 0 && totalData.justified === 0;

  const handleDateChange = (value: string) => {
    if (!value) return;
    
    try {
      const date = createLocalDate(value);
      if (!isNaN(date.getTime())) {
        setSelectedDate(date);
      }
    } catch (error) {
      console.error('Erro ao processar data:', error);
    }
  };


  const getDateInput = () => {
    switch (timeFrame) {
      case 'day':
        return (
          <input
            type="date"
            value={formatDateToString(selectedDate)}
            onChange={(e) => handleDateChange(e.target.value)}
            className="bg-white text-emerald-600 px-3 py-1 rounded text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300"
          />
        );
      case 'week':
        const weekNumber = getISOWeek(selectedDate);
        const year = selectedDate.getFullYear();
        return (
          <input
            type="week"
            value={`${year}-W${String(weekNumber).padStart(2, '0')}`}
            onChange={(e) => {
              if (e.target.value) {
                const [yearStr, weekStr] = e.target.value.split('-W');
                const weekNum = parseInt(weekStr);
                const yearNum = parseInt(yearStr);
                
                // Calcula a primeira segunda-feira da semana especificada
                const jan4 = new Date(yearNum, 0, 4);
                const firstMonday = new Date(jan4);
                firstMonday.setDate(jan4.getDate() - (jan4.getDay() - 1));
                if (jan4.getDay() === 0) {
                  firstMonday.setDate(firstMonday.getDate() - 6);
                }
                
                const targetDate = new Date(firstMonday);
                targetDate.setDate(firstMonday.getDate() + (weekNum - 1) * 7);
                
                setSelectedDate(targetDate);
              }
            }}
            className="bg-white text-emerald-600 px-3 py-1 rounded text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300"
          />
        );
      case 'month':
        const monthValue = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}`;
        return (
          <input
            type="month"
            value={monthValue}
            onChange={(e) => {
              if (e.target.value) {
                const [year, month] = e.target.value.split('-');
                const newDate = new Date(parseInt(year), parseInt(month) - 1, 1);
                setSelectedDate(newDate);
              }
            }}
            className="bg-white text-emerald-600 px-3 py-1 rounded text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300"
          />
        );
      case 'year':
        return (
          <div className="relative flex items-center">
            {/* Botões de navegação */}
            <button
              onClick={() => {
                const newDate = new Date(selectedDate);
                newDate.setFullYear(selectedDate.getFullYear() - 1);
                setSelectedDate(newDate);
              }}
              className="bg-white text-emerald-600 px-2 py-1 rounded-l text-sm font-bold hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-300 border-r border-emerald-200"
              title="Ano anterior"
            >
              ‹
            </button>
            <input
              type="number"
              value={selectedDate.getFullYear()}
              min="2000"
              max="2099"
              onChange={(e) => {
                const year = parseInt(e.target.value);
                if (!isNaN(year)) {
                  const newDate = new Date(selectedDate);
                  newDate.setFullYear(year);
                  setSelectedDate(newDate);
                }
              }}
              onBlur={(e) => {
                const year = parseInt(e.target.value);
                if (isNaN(year) || year < 2000 || year > 2099) {
                  const validYear = Math.max(2000, Math.min(2099, year || selectedDate.getFullYear()));
                  const newDate = new Date(selectedDate);
                  newDate.setFullYear(validYear);
                  setSelectedDate(newDate);
                  e.target.value = validYear.toString();
                }
              }}
              className="bg-white text-emerald-600 px-3 py-1 text-sm w-20 text-center focus:outline-none focus:ring-2 focus:ring-emerald-300 border-0"
              style={{
                WebkitAppearance: 'none',
                MozAppearance: 'textfield'
              }}
              placeholder="Ano"
            />
            <button
              onClick={() => {
                const newDate = new Date(selectedDate);
                newDate.setFullYear(selectedDate.getFullYear() + 1);
                setSelectedDate(newDate);
              }}
              className="bg-white text-emerald-600 px-2 py-1 rounded-r text-sm font-bold hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-300 border-l border-emerald-200"
              title="Próximo ano"
            >
              ›
            </button>
          </div>
        );
      default:
        return null;
    }
  };
  
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      <div className="p-4 bg-slate-50 dark:bg-gray-800"> 
        <div className="flex flex-wrap items-center gap-3 mb-6 p-3 bg-slate-100 dark:bg-slate-700/50 rounded-xl">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="bg-white dark:bg-gray-700 text-slate-800 dark:text-white px-3 py-2 rounded-lg text-sm border border-slate-200 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">Todas as Turmas</option>
              {classes.map(cls => (
                <option key={cls.id} value={cls.id}>{cls.name}</option>
              ))}
            </select>
            <select
              value={timeFrame}
              onChange={(e) => setTimeFrame(e.target.value as 'day' | 'week' | 'month' | 'year')}
              className="bg-white dark:bg-gray-700 text-slate-800 dark:text-white px-3 py-2 rounded-lg text-sm border border-slate-200 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="day">Diário</option>
              <option value="week">Semanal</option>
              <option value="month">Mensal</option>
              <option value="year">Anual</option>
            </select>
            {getDateInput()}
          </div>
        </div>
        
        {noDataAvailable ? (
          <div className="text-center py-12">
            <Calendar className="mx-auto h-16 w-16 text-gray-400 mb-4" />
            <p className="text-slate-600 dark:text-slate-400">
              Sem dados de frequência disponíveis para o período selecionado.
            </p>
            <p className="text-slate-500 text-sm mt-2">
              Registre a presença dos alunos para visualizar os gráficos.
            </p>
          </div>
        ) : (
          <div className="h-80">
            <Pie data={pieData} options={pieOptions} />
          </div>
        )}
        
        {!noDataAvailable && (
          <div className="grid grid-cols-3 gap-3 mt-4 text-center text-sm">
            <div className="bg-emerald-50 dark:bg-emerald-900/30 p-2 rounded-lg border border-emerald-100 dark:border-emerald-800">
              <div className="font-bold text-emerald-600 dark:text-emerald-400">
                {totalData.present}
              </div>
              <div className="text-slate-600 dark:text-slate-400">Presenças</div>
            </div>
            <div className="bg-rose-50 dark:bg-rose-900/30 p-2 rounded-lg border border-rose-100 dark:border-rose-800">
              <div className="font-bold text-rose-600 dark:text-rose-400">
                {totalData.absent}
              </div>
              <div className="text-slate-600 dark:text-slate-400">Faltas</div>
            </div>
            <div className="bg-amber-50 dark:bg-amber-900/30 p-2 rounded-lg border border-amber-100 dark:border-amber-800">
              <div className="font-bold text-amber-600 dark:text-amber-400">
                {totalData.justified}
              </div>
              <div className="text-slate-600 dark:text-slate-400">Justificadas</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceChart;
