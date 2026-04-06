import React, { useState } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Search, CheckCircle, XCircle, AlertCircle, Calendar } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { AttendanceStatus } from '../../types';

// Função para criar data local sem problemas de timezone
const createLocalDate = (dateString: string) => {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const StatusBadge: React.FC<{ status: AttendanceStatus }> = ({ status }) => {
  switch (status) {
    case 'present':
      return (
        <span className="inline-flex items-center bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
          <CheckCircle className="w-3.5 h-3.5 mr-1" />
          Presente
        </span>
      );
    case 'absent':
      return (
        <span className="inline-flex items-center bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
          <XCircle className="w-3.5 h-3.5 mr-1" />
          Ausente
        </span>
      );
    case 'justified':
      return (
        <span className="inline-flex items-center bg-amber-100 text-amber-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
          <AlertCircle className="w-3.5 h-3.5 mr-1" />
          Justificado
        </span>
      );
    default:
      return null;
  }
};

const StudentAttendanceHistory: React.FC = () => {
  const { students, getStudentAttendanceHistory, getStudentAttendanceSummary, getClass } = useData();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  // Filter students based on search query
  const filteredStudents = searchQuery
    ? students.filter(s => 
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) && 
        s.active
      )
    : students.filter(s => s.active);
  
  // Get attendance records for selected student
  const attendanceRecords = selectedStudentId 
    ? getStudentAttendanceHistory(selectedStudentId)
        .filter(record => {
          // Comparar as datas como strings para evitar problemas de timezone
          if (startDate && record.date < startDate) return false;
          if (endDate && record.date > endDate) return false;
          return true;
        })
        .sort((a, b) => (a.date < b.date ? 1 : -1)) // Sort by date (newest first)
    : [];
  
  // Get summary for selected student
  const summary = selectedStudentId ? getStudentAttendanceSummary(selectedStudentId) : null;
  
  // Get selected student
  const selectedStudent = selectedStudentId 
    ? students.find(s => s.id === selectedStudentId) 
    : null;
  
  const selectedStudentClass = selectedStudent 
    ? getClass(selectedStudent.classId) 
    : null;

  // Função para formatar a data de exibição dos filtros ativos
  const formatDisplayDate = (dateString: string) => {
    if (!dateString) return '';
    try {
      const localDate = createLocalDate(dateString);
      return format(localDate, 'dd/MM/yyyy', { locale: ptBR });
    } catch (error) {
      return dateString;
    }
  };

  // Função para formatar a data na tabela
  const formatTableDate = (dateString: string) => {
    try {
      const localDate = createLocalDate(dateString);
      return format(localDate, 'dd/MM/yyyy (EEEE)', { locale: ptBR });
    } catch (error) {
      return dateString;
    }
  };
  
  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 border border-slate-200 dark:border-slate-700 transition-colors duration-200">
      <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-6">Histórico de Frequência por Aluno</h2>
      
      <div className="mb-6">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar aluno por nome..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
          />
        </div>
        
        {filteredStudents.length > 0 && (
          <div className="max-h-48 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-md">
            <ul className="divide-y divide-slate-200 dark:divide-slate-700">
              {filteredStudents.map(student => (
                <li 
                  key={student.id}
                  className={`px-4 py-2 cursor-pointer transition-colors ${
                    selectedStudentId === student.id ? 'bg-emerald-50 dark:bg-emerald-900/30' : 'hover:bg-slate-50 dark:hover:bg-slate-700/50'
                  }`}
                  onClick={() => setSelectedStudentId(student.id)}
                >
                  <div className="font-medium text-slate-900 dark:text-white">{student.name}</div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">
                    Turma: {getClass(student.classId)?.name || 'N/A'}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      
      {selectedStudent && (
        <>
          <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg mb-6 border border-slate-200 dark:border-slate-600">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="text-xl font-semibold text-slate-800 dark:text-white">{selectedStudent.name}</h3>
                <p className="text-slate-500 dark:text-slate-400">Turma: {selectedStudentClass?.name || 'N/A'}</p>
              </div>
              
              {summary && (
                <div className="mt-4 md:mt-0 grid grid-cols-3 gap-3">
                  <div className="text-center p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-md border border-emerald-100 dark:border-emerald-800">
                    <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{summary.present}</div>
                    <div className="text-sm text-slate-600 dark:text-slate-400">Presenças</div>
                  </div>
                  <div className="text-center p-2 bg-red-50 dark:bg-red-900/20 rounded-md border border-red-100 dark:border-red-800">
                    <div className="text-xl font-bold text-red-600 dark:text-red-400">{summary.absent}</div>
                    <div className="text-sm text-slate-600 dark:text-slate-400">Faltas</div>
                  </div>
                  <div className="text-center p-2 bg-amber-50 dark:bg-amber-900/20 rounded-md border border-amber-100 dark:border-amber-800">
                    <div className="text-xl font-bold text-amber-600 dark:text-amber-400">{summary.justified}</div>
                    <div className="text-sm text-slate-600 dark:text-slate-400">Justificadas</div>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          <div className="mb-6">
            <div className="flex flex-col md:flex-row md:items-end gap-4">
              <div>
                <label htmlFor="start-date" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  <Calendar className="w-4 h-4 inline-block mr-1 mb-1" />
                  Data Inicial
                </label>
                <input
                  type="date"
                  id="start-date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="end-date" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  <Calendar className="w-4 h-4 inline-block mr-1 mb-1" />
                  Data Final
                </label>
                <input
                  type="date"
                  id="end-date"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>
              <button
                onClick={() => {
                  setStartDate('');
                  setEndDate('');
                }}
                className="py-2 px-4 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 transition-colors border border-transparent dark:border-slate-600"
              >
                Limpar filtros
              </button>
            </div>

            {/* Mostrar filtros ativos */}
            {(startDate || endDate) && (
              <div className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-md border border-emerald-100 dark:border-emerald-800">
                <p className="text-sm text-emerald-700 dark:text-emerald-300">
                  <strong>Filtros ativos:</strong> 
                  {startDate && (
                    <span className="ml-2">
                      De: {formatDisplayDate(startDate)}
                    </span>
                  )}
                  {endDate && (
                    <span className="ml-2">
                       Até: {formatDisplayDate(endDate)}
                    </span>
                  )}
                  <span className="ml-2">
                    ({attendanceRecords.length} registro{attendanceRecords.length !== 1 ? 's' : ''} encontrado{attendanceRecords.length !== 1 ? 's' : ''})
                  </span>
                </p>
              </div>
            )}
          </div>
          
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-lg">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
              <thead className="bg-slate-50 dark:bg-slate-800/80">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider"
                  >
                    Data
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider"
                  >
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                {attendanceRecords.length > 0 ? (
                  attendanceRecords.map(record => (
                    <tr key={record.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 dark:text-slate-200">
                        {formatTableDate(record.date)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={record.status} />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={2} className="px-6 py-4 text-center text-sm text-slate-500 dark:text-slate-400">
                      Nenhum registro de frequência encontrado
                      {(startDate || endDate) && " para o período selecionado"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
      
      {!selectedStudent && (
        <div className="text-center py-12 border border-dashed border-slate-300 dark:border-slate-600 rounded-lg mt-6">
          <Search className="w-12 h-12 mx-auto text-slate-400 dark:text-slate-500 mb-4" />
          <p className="text-slate-500 dark:text-slate-400">Selecione um aluno para visualizar o histórico de frequência</p>
        </div>
      )}
    </div>
  );
};

export default StudentAttendanceHistory;

