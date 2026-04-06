import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Medal, AlertTriangle } from 'lucide-react';
import { useData } from '../../context/DataContext';
import {
  format,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  parseISO
} from 'date-fns';
import { ptBR } from 'date-fns/locale';

const AbsenteeRanking: React.FC = () => {
  const { getClass, classes, attendanceRecords, students } = useData();

  const [timeFrame, setTimeFrame] = useState<'week' | 'month' | 'year'>('month');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedClassId, setSelectedClassId] = useState<string>('all');
  
  // Refs para os inputs de data
  const weekInputRef = useRef<HTMLInputElement>(null);
  const monthInputRef = useRef<HTMLInputElement>(null);
  const yearInputRef = useRef<HTMLInputElement>(null);

  const getDateRange = () => {
    switch (timeFrame) {
      case 'week':
        return {
          start: startOfWeek(selectedDate, { weekStartsOn: 1 }),
          end: endOfWeek(selectedDate, { weekStartsOn: 1 }),
        };
      case 'month':
        return {
          start: startOfMonth(selectedDate),
          end: endOfMonth(selectedDate),
        };
      case 'year':
        return {
          start: startOfYear(selectedDate),
          end: endOfYear(selectedDate),
        };
      default:
        return {
          start: new Date(),
          end: new Date(),
        };
    }
  };

  const { start, end } = getDateRange();

  // Proteção contra limpeza dos campos de data (apenas para week e month)
  useEffect(() => {
    const protectInput = (inputRef: React.RefObject<HTMLInputElement>, defaultValue: string, inputType: string) => {
      const input = inputRef.current;
      if (!input) return;

      // Não aplicar proteção excessiva no input de ano
      if (inputType === 'year') return;

      const handleInputChange = () => {
        if (!input.value) {
          input.value = defaultValue;
        }
      };

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault();
        }
      };

      const handleFocus = () => {
        if (!input.value) {
          input.value = defaultValue;
        }
      };

      input.addEventListener('input', handleInputChange);
      input.addEventListener('change', handleInputChange);
      input.addEventListener('keydown', handleKeyDown);
      input.addEventListener('focus', handleFocus);

      return () => {
        input.removeEventListener('input', handleInputChange);
        input.removeEventListener('change', handleInputChange);
        input.removeEventListener('keydown', handleKeyDown);
        input.removeEventListener('focus', handleFocus);
      };
    };

    // Proteger apenas week e month, deixar year livre
    const cleanupWeek = protectInput(weekInputRef, `${format(selectedDate, 'yyyy')}-W${format(selectedDate, 'II')}`, 'week');
    const cleanupMonth = protectInput(monthInputRef, format(selectedDate, 'yyyy-MM'), 'month');

    return () => {
      cleanupWeek?.();
      cleanupMonth?.();
    };
  }, [selectedDate, timeFrame]);

  // Calcular ranking localmente com correção do filtro por turma
  const ranking = useMemo(() => {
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

    // Filtrar registros de ausência pelo período e alunos ativos da turma
    const filteredRecords = attendanceRecords.filter(record => {
      const recordDate = parseISO(record.date);
      const isInDateRange = recordDate >= start && recordDate <= end;
      const isCurrentStudent = currentStudentIds.includes(record.studentId);
      return isInDateRange && isCurrentStudent && record.status === 'absent';
    });

    if (filteredRecords.length === 0) {
      return [];
    }

    // Contar faltas por aluno
    const absenceCount: { [studentId: string]: number } = {};
    
    filteredRecords.forEach(record => {
      if (record.status === 'absent') {
        absenceCount[record.studentId] = (absenceCount[record.studentId] || 0) + 1;
      }
    });

    // Filtrar estudantes pela turma selecionada E que estejam ATIVOS
    const filteredStudents = selectedClassId === 'all' 
      ? students.filter(student => student.active)
      : students.filter(student => student.classId === selectedClassId && student.active);

    // Criar ranking apenas com alunos que têm faltas
    const rankingData = filteredStudents
      .filter(student => absenceCount[student.id] > 0)
      .map(student => ({
        student,
        absences: absenceCount[student.id] || 0
      }))
      .sort((a, b) => b.absences - a.absences); // Ordenar por número de faltas (decrescente)

    return rankingData;
  }, [attendanceRecords, students, start, end, selectedClassId]);

  const getMedalColor = (position: number): string => {
    switch (position) {
      case 0:
        return 'text-yellow-500';
      case 1:
        return 'text-gray-400';
      case 2:
        return 'text-amber-600';
      default:
        return 'text-gray-300';
    }
  };


  const handleClassChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedClassId(e.target.value);
  };

  const handleTimeFrameChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setTimeFrame(e.target.value as 'week' | 'month' | 'year');
  };

  const getDateInput = () => {
    switch (timeFrame) {
      case 'week':
        return (
          <div className="relative">
            <input
              ref={weekInputRef}
              type="week"
              value={`${format(selectedDate, 'yyyy')}-W${format(selectedDate, 'II')}`}
              onChange={e => {
                if (e.target.value) {
                  const [year, week] = e.target.value.split('-W');
                  const jan1 = new Date(Number(year), 0, 1);
                  const firstWeek = startOfWeek(jan1, { weekStartsOn: 1 });
                  const date = new Date(firstWeek);
                  date.setDate(firstWeek.getDate() + (Number(week) - 1) * 7);
                  setSelectedDate(date);
                } else {
                  // Restaura o valor se tentar limpar
                  e.target.value = `${format(selectedDate, 'yyyy')}-W${format(selectedDate, 'II')}`;
                }
              }}
              onKeyDown={e => {
                if (e.key === 'Delete' || e.key === 'Backspace') {
                  e.preventDefault();
                }
              }}
              onFocus={e => {
                if (!e.target.value) {
                  e.target.value = `${format(selectedDate, 'yyyy')}-W${format(selectedDate, 'II')}`;
                }
              }}
              className="bg-white text-red-600 px-3 py-1 rounded text-sm focus:outline-none focus:ring-2 focus:ring-red-300"
              style={{
                WebkitAppearance: 'none',
                MozAppearance: 'textfield'
              }}
            />
          </div>
        );
      case 'month':
        return (
          <div className="relative">
            <input
              ref={monthInputRef}
              type="month"
              value={format(selectedDate, 'yyyy-MM')}
              onChange={e => {
                if (e.target.value) {
                  const [year, month] = e.target.value.split('-');
                  setSelectedDate(new Date(Number(year), Number(month) - 1, 1));
                } else {
                  // Restaura o valor se tentar limpar
                  e.target.value = format(selectedDate, 'yyyy-MM');
                }
              }}
              onKeyDown={e => {
                if (e.key === 'Delete' || e.key === 'Backspace') {
                  e.preventDefault();
                }
              }}
              onFocus={e => {
                if (!e.target.value) {
                  e.target.value = format(selectedDate, 'yyyy-MM');
                }
              }}
              className="bg-white text-red-600 px-3 py-1 rounded text-sm focus:outline-none focus:ring-2 focus:ring-red-300"
              style={{
                WebkitAppearance: 'none',
                MozAppearance: 'textfield'
              }}
            />
          </div>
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
              className="bg-white text-red-600 px-2 py-1 rounded-l text-sm font-bold hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-300 border-r border-red-200"
              title="Ano anterior"
            >
              ‹
            </button>
            
            {/* Input do ano com maior flexibilidade */}
            <input
              ref={yearInputRef}
              type="number"
              value={selectedDate.getFullYear()}
              min="2000"
              max="2099"
              onChange={e => {
                const year = parseInt(e.target.value);
                if (!isNaN(year)) {
                  const newDate = new Date(selectedDate);
                  newDate.setFullYear(year);
                  setSelectedDate(newDate);
                }
              }}
              onBlur={e => {
                // Validação mais flexível no blur
                const year = parseInt(e.target.value);
                if (isNaN(year) || year < 2000 || year > 2099) {
                  const validYear = Math.max(2000, Math.min(2099, year || selectedDate.getFullYear()));
                  const newDate = new Date(selectedDate);
                  newDate.setFullYear(validYear);
                  setSelectedDate(newDate);
                  e.target.value = validYear.toString();
                }
              }}
              className="bg-white text-red-600 px-3 py-1 text-sm w-20 text-center focus:outline-none focus:ring-2 focus:ring-red-300 border-0"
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
              className="bg-white text-red-600 px-2 py-1 rounded-r text-sm font-bold hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-300 border-l border-red-200"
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

  const getSelectedClassInfo = () => {
    if (selectedClassId === 'all') return null;
    const selectedClass = classes.find(cls => cls.id === selectedClassId);
    return selectedClass ? selectedClass.name : 'N/A';
  };

  const getTimeFrameDisplay = () => {
    switch (timeFrame) {
      case 'week':
        return `Semana de ${format(start, 'dd/MM/yyyy', { locale: ptBR })} a ${format(end, 'dd/MM/yyyy', { locale: ptBR })}`;
      case 'month':
        return `${format(selectedDate, 'MMMM yyyy', { locale: ptBR })}`;
      case 'year':
        return `Ano ${format(selectedDate, 'yyyy')}`;
      default:
        return '';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      <div className="p-4 bg-slate-50 dark:bg-gray-800">
        <div className="flex flex-wrap items-center gap-3 mb-6 p-3 bg-slate-100 dark:bg-slate-700/50 rounded-xl">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedClassId}
              onChange={handleClassChange}
              className="bg-white dark:bg-gray-700 text-slate-800 dark:text-white px-3 py-2 rounded-lg text-sm border border-slate-200 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <option value="all">Todas as Turmas</option>
              {classes.map(cls => (
                <option key={cls.id} value={cls.id}>
                  {cls.name}
                </option>
              ))}
            </select>
            <select
              value={timeFrame}
              onChange={handleTimeFrameChange}
              className="bg-white dark:bg-gray-700 text-slate-800 dark:text-white px-3 py-2 rounded-lg text-sm border border-slate-200 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <option value="week">Semanal</option>
              <option value="month">Mensal</option>
              <option value="year">Anual</option>
            </select>
            {getDateInput()}
          </div>
          
          <div className="ml-auto flex items-center gap-4">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {getTimeFrameDisplay()}
            </span>
            {getSelectedClassInfo() && (
              <span className="text-xs bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-2.5 py-1 rounded-full font-medium border border-red-200 dark:border-red-800/50">
                {getSelectedClassInfo()}
              </span>
            )}
          </div>
        </div>

      {ranking.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider w-12">#</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Aluno</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Turma</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider w-20">Faltas</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {ranking.map((item, index) => (
                <tr
                  key={item.student.id}
                  className={
                    index < 3
                      ? 'bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors'
                  }
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center justify-center">
                      {index < 3 ? (
                        <Medal className={`w-5 h-5 ${getMedalColor(index)}`} />
                      ) : (
                        <span className="text-gray-500 dark:text-gray-400 font-medium">{index + 1}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{item.student.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500 dark:text-gray-400">{getClass(item.student.classId)?.name || 'N/A'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <span className={`${index < 3 ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-gray-900 dark:text-gray-100'}`}>
                      {item.absences}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-6 text-center">
          <AlertTriangle className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500 mb-4" />
          <p className="text-gray-500 dark:text-gray-400">
            {selectedClassId === 'all' 
              ? 'Nenhum registro de faltas encontrado para o período selecionado.'
              : `Nenhum registro de faltas encontrado para a turma selecionada no período informado.`
            }
          </p>
        </div>
      )}
      </div>
    </div>
  );
};

export default AbsenteeRanking;
