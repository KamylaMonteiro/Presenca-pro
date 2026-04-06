import React, { useState } from 'react';
import { GraduationCap, Search } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { Student } from '../../types';

interface StudentListProps {
  classId?: string;
}

const StudentList: React.FC<StudentListProps> = ({ classId }) => {
  const { classes, students, getStudentsByClass, getClass } = useData();
  const [selectedClassId, setSelectedClassId] = useState(classId || '');
  const [searchQuery, setSearchQuery] = useState('');
  
  let filteredStudents: Student[] = classId 
    ? getStudentsByClass(classId)
    : selectedClassId 
      ? getStudentsByClass(selectedClassId) 
      : students;
  
  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    filteredStudents = filteredStudents.filter(
      student => student.name.toLowerCase().includes(query)
    );
  }
  
  if (!classId && classes.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 border border-slate-200 dark:border-slate-700 transition-colors duration-200">
        <div className="text-center py-8">
          <GraduationCap className="w-16 h-16 mx-auto text-slate-400 dark:text-slate-500 mb-4" />
          <h3 className="text-lg font-medium text-slate-900 dark:text-white">Nenhuma turma cadastrada</h3>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Cadastre uma turma antes de adicionar alunos.
          </p>
        </div>
      </div>
    );
  }
  
  if (students.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 border border-slate-200 dark:border-slate-700 transition-colors duration-200">
        <div className="text-center py-8">
          <GraduationCap className="w-16 h-16 mx-auto text-slate-400 dark:text-slate-500 mb-4" />
          <h3 className="text-lg font-medium text-slate-900 dark:text-white">Nenhum aluno cadastrado</h3>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Adicione alunos para começar a registrar a frequência.
          </p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md overflow-hidden border border-slate-200 dark:border-slate-700 transition-colors duration-200">
      <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">
          {classId && getClass(classId) 
            ? `Alunos da Turma: ${getClass(classId)?.name}` 
            : 'Lista de Alunos'}
        </h2>
        
        {!classId && (
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="sm:w-1/2">
              <label htmlFor="classFilter" className="sr-only">
                Filtrar por Turma
              </label>
              <select
                id="classFilter"
                value={selectedClassId}
                onChange={e => setSelectedClassId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
              >
                <option value="">Todas as Turmas</option>
                {classes.map(cls => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:w-1/2 relative">
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar aluno..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        )}
      </div>
      
      {filteredStudents.length === 0 ? (
        <div className="text-center p-8">
          <p className="text-slate-500 dark:text-slate-400">Nenhum aluno encontrado.</p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-200 dark:divide-slate-700 bg-white dark:bg-slate-800">
          {filteredStudents.map(student => {
            const studentClass = getClass(student.classId);
            
            return (
              <li 
                key={student.id} 
                className={`p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors duration-150 ${!student.active ? 'bg-slate-100 dark:bg-slate-900/50 opacity-70' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className={`font-medium ${!student.active ? 'text-slate-500 dark:text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                      {student.name}
                    </span>
                    {!classId && studentClass && (
                      <span className="text-sm text-slate-500 dark:text-slate-400">
                        Turma: {studentClass.name}
                      </span>
                    )}
                    {!student.active && (
                      <span className="text-xs text-red-600 dark:text-red-400 mt-1">
                        Inativo
                      </span>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default StudentList;
