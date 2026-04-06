import React, { useState, useEffect, useRef } from 'react';
import { format, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CheckCircle, XCircle, AlertCircle, Calendar, User, Check, X, Loader } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { AttendanceStatus } from '../../types';

interface AttendanceStatusButtonProps {
  status: AttendanceStatus;
  currentStatus: AttendanceStatus | null;
  onClick: () => void;
  disabled?: boolean;
}

const AttendanceStatusButton: React.FC<AttendanceStatusButtonProps> = ({ status, currentStatus, onClick, disabled }) => {
  const isActive = currentStatus === status;
  
  const getStatusConfig = () => {
    switch (status) {
      case 'present':
        return {
          icon: <CheckCircle className={`w-4 h-4 sm:w-5 sm:h-5 ${isActive ? 'text-white' : 'text-green-600 dark:text-green-400'}`} />,
          text: 'Presente',
          bgColor: isActive ? 'bg-green-600' : 'bg-white dark:bg-gray-800',
          borderColor: isActive ? 'border-green-600' : 'border-green-600 dark:border-green-400',
          textColor: isActive ? 'text-white' : 'text-green-600 dark:text-green-400',
          hoverBg: 'hover:bg-green-50 dark:hover:bg-green-900/30'
        };
      case 'absent':
        return {
          icon: <XCircle className={`w-4 h-4 sm:w-5 sm:h-5 ${isActive ? 'text-white' : 'text-red-600 dark:text-red-400'}`} />,
          text: 'Ausente',
          bgColor: isActive ? 'bg-red-600' : 'bg-white dark:bg-gray-800',
          borderColor: isActive ? 'border-red-600' : 'border-red-600 dark:border-red-400',
          textColor: isActive ? 'text-white' : 'text-red-600 dark:text-red-400',
          hoverBg: 'hover:bg-red-50 dark:hover:bg-red-900/30'
        };
      case 'justified':
        return {
          icon: <AlertCircle className={`w-4 h-4 sm:w-5 sm:h-5 ${isActive ? 'text-white' : 'text-amber-600 dark:text-amber-400'}`} />,
          text: 'Justificado',
          bgColor: isActive ? 'bg-amber-600' : 'bg-white dark:bg-gray-800',
          borderColor: isActive ? 'border-amber-600' : 'border-amber-600 dark:border-amber-400',
          textColor: isActive ? 'text-white' : 'text-amber-600 dark:text-amber-400',
          hoverBg: 'hover:bg-amber-50 dark:hover:bg-amber-900/30'
        };
      default:
        return {
          icon: <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 dark:text-green-400" />,
          text: 'Presente',
          bgColor: 'bg-white dark:bg-gray-800',
          borderColor: 'border-green-600 dark:border-green-400',
          textColor: 'text-green-600 dark:text-green-400',
          hoverBg: 'hover:bg-green-50 dark:hover:bg-green-900/30'
        };
    }
  };
  
  const config = getStatusConfig();
  
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center justify-center px-2 py-1 sm:px-3 sm:py-1.5 border rounded-full text-xs sm:text-sm font-medium transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
        config.bgColor
      } ${config.borderColor} ${config.textColor} ${!isActive && !disabled && config.hoverBg}`}
    >
      {config.icon}
      <span className="ml-1 hidden sm:inline">{config.text}</span>
    </button>
  );
};

const AttendanceForm: React.FC = () => {
  const { classes, getActiveStudentsByClass, recordAttendance, getAttendanceByStudentAndDate, loading: dataLoading } = useData();
  const [classId, setClassId] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [displayDate, setDisplayDate] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const dateInputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    if (date) {
      // Add one day to fix the date display
      const dateObj = addDays(new Date(date), 1);
      const formattedDate = format(dateObj, 'EEEE, d', { locale: ptBR });
      setDisplayDate(formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1));
    }
  }, [date]);

  // Função para interceptar tentativas de limpar o campo
  useEffect(() => {
    const handleDateInput = () => {
      if (dateInputRef.current && !dateInputRef.current.value) {
        // Se o campo estiver vazio, restaura a data atual
        setDate(format(new Date(), 'yyyy-MM-dd'));
      }
    };

    const dateInput = dateInputRef.current;
    if (dateInput) {
      dateInput.addEventListener('change', handleDateInput);
      dateInput.addEventListener('input', handleDateInput);
      
      // Intercepta cliques no botão de limpar (se existir)
      const observer = new MutationObserver(() => {
        if (!dateInput.value && date) {
          dateInput.value = date;
        }
      });
      
      observer.observe(dateInput, { attributes: true, attributeFilter: ['value'] });
      
      return () => {
        dateInput.removeEventListener('change', handleDateInput);
        dateInput.removeEventListener('input', handleDateInput);
        observer.disconnect();
      };
    }
  }, [date]);
  
  const students = classId ? getActiveStudentsByClass(classId) : [];
  
  const handleStatusChange = async (studentId: string, status: AttendanceStatus) => {
    if (classId && date && !isRecording) {
      setIsRecording(true);
      try {
        await recordAttendance(studentId, classId, date, status);
      } catch (error) {
        console.error('Error recording attendance:', error);
      } finally {
        setIsRecording(false);
      }
    }
  };
  
  const getStudentStatus = (studentId: string) => {
    const record = date ? getAttendanceByStudentAndDate(studentId, date) : undefined;
    return record ? record.status : null;
  };

  if (dataLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="flex items-center justify-center py-8">
          <Loader className="w-8 h-8 animate-spin text-emerald-600" />
        </div>
      </div>
    );
  }
  
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 sm:p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Registrar Presença</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          <div>
            <label
              htmlFor="attendanceDate"
              className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-200 mb-2"
            >
              <Calendar className="w-4 h-4 mr-2" />
              Data da Aula
            </label>
            <div className="relative">
              <input
                type="date"
                id="attendanceDate"
                ref={dateInputRef}
                value={date}
                onChange={e => {
                  // Previne que o valor seja limpo
                  if (e.target.value) {
                    setDate(e.target.value);
                  } else {
                    // Se tentar limpar, mantém a data atual
                    e.target.value = date;
                  }
                }}
                onKeyDown={(e) => {
                  // Previne teclas que podem limpar o campo
                  if (e.key === 'Delete' || e.key === 'Backspace') {
                    e.preventDefault();
                  }
                }}
                onFocus={(e) => {
                  // Garante que sempre tenha um valor ao focar
                  if (!e.target.value) {
                    e.target.value = date;
                  }
                }}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 dark:bg-gray-700 dark:text-white text-sm sm:text-base"
                style={{
                  WebkitAppearance: 'none',
                  MozAppearance: 'textfield'
                }}
              />
            </div>
            {displayDate && (
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {displayDate} de {format(addDays(new Date(date), 1), 'MMMM yyyy', { locale: ptBR })}
              </p>
            )}
          </div>
          
          <div>
            <label
              htmlFor="classSelection"
              className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-200 mb-2"
            >
              <User className="w-4 h-4 mr-2" />
              Selecionar Turma
            </label>
            <select
              id="classSelection"
              value={classId}
              onChange={e => setClassId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 dark:bg-gray-700 dark:text-white text-sm sm:text-base"
            >
              <option value="">Selecione uma turma</option>
              {classes.map(cls => (
                <option key={cls.id} value={cls.id}>
                  {cls.name}
                </option>
                ))}
            </select>
          </div>
        </div>
      </div>
      
      {classId && students.length > 0 ? (
        <div>
          <div className="border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">
            <h3 className="text-md font-medium text-gray-900 dark:text-white">Lista de Alunos</h3>
          </div>
          
          <div className="space-y-3">
            {students.map(student => {
              const currentStatus = getStudentStatus(student.id);
              
              return (
                <div 
                  key={student.id} 
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-150"
                >
                  <div className="font-medium text-gray-800 dark:text-white mb-2 sm:mb-0 text-sm sm:text-base">{student.name}</div>
                  <div className="flex flex-wrap gap-1 sm:gap-2">
                    <AttendanceStatusButton
                      status="present"
                      currentStatus={currentStatus || null}
                      onClick={() => handleStatusChange(student.id, 'present')}
                      disabled={isRecording}
                    />
                    <AttendanceStatusButton
                      status="absent"
                      currentStatus={currentStatus || null}
                      onClick={() => handleStatusChange(student.id, 'absent')}
                      disabled={isRecording}
                    />
                    <AttendanceStatusButton
                      status="justified"
                      currentStatus={currentStatus || null}
                      onClick={() => handleStatusChange(student.id, 'justified')}
                      disabled={isRecording}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="mt-6 flex justify-end items-center text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center mr-4">
              <Check className="w-4 h-4 text-green-600 dark:text-green-400 mr-1" />
              <span>Presença registrada automaticamente</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-8 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
          {!classId ? (
            <>
              <User className="w-12 h-12 mx-auto text-gray-400 dark:text-gray-500 mb-3" />
              <p className="text-gray-500 dark:text-gray-400">Selecione uma turma para registrar presenças</p>
            </>
          ) : (
            <>
              <X className="w-12 h-12 mx-auto text-gray-400 dark:text-gray-500 mb-3" />
              <p className="text-gray-500 dark:text-gray-400">Não há alunos ativos nesta turma</p>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default AttendanceForm;
