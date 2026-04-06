import React, { useState } from 'react';
import Layout from '../components/Layout/Layout';
import { useData } from '../context/DataContext';
import { Search, UserSquare2, Filter } from 'lucide-react';
import StudentProfile from '../components/StudentManagement/StudentProfile';

const StudentProfiles: React.FC = () => {
  const { students, classes } = useData();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [showInactiveOnly, setShowInactiveOnly] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);

  const filteredStudents = students.filter(student => {
    const studentName = typeof student.name === 'string' ? student.name.toLowerCase() : '';
    const matchesSearch = studentName.includes(searchQuery.toLowerCase());
    const matchesClass = selectedClassId ? student.classId === selectedClassId : true;
    const matchesStatus = showInactiveOnly ? !student.active : true;
    return matchesSearch && matchesClass && matchesStatus;
  });

  return (
    <Layout title="Perfis dos Alunos">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 transition-colors duration-200 border border-slate-200 dark:border-slate-700">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              placeholder="Buscar aluno..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            />
          </div>
          
          <div className="md:w-1/4">
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            >
              <option value="">Todas as Turmas</option>
              {classes.map(cls => (
                <option key={cls.id} value={cls.id}>{cls.name}</option>
              ))}
            </select>
          </div>
          
          <div className="md:w-auto">
            <button
              onClick={() => setShowInactiveOnly(!showInactiveOnly)}
              className={`flex items-center px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800 transition-colors ${
                showInactiveOnly
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600 border border-transparent dark:border-slate-600'
              }`}
            >
              <Filter className="w-5 h-5 mr-2" />
              Mostrar Inativos
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStudents.map(student => {
            const studentClass = classes.find(c => c.id === student.classId);
            
            return (
              <div
                key={student.id}
                onClick={() => setSelectedStudent(student.id)}
                className={`p-4 rounded-lg border cursor-pointer transition-all duration-200 ${
                  student.active
                    ? 'hover:border-emerald-500 dark:hover:border-emerald-400 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                    : 'bg-slate-50 dark:bg-slate-900/50 hover:border-red-500 dark:hover:border-red-400 border-slate-300 dark:border-slate-700 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className={`font-medium ${student.active ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}>
                      {student.name}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Turma: {studentClass?.name || 'Sem turma'}
                    </p>
                    {!student.active && (
                      <span className="inline-block mt-1 text-xs font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded border border-red-100 dark:border-red-800">
                        Inativo
                      </span>
                    )}
                  </div>
                  <UserSquare2 className={`w-5 h-5 ${student.active ? 'text-emerald-500 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`} />
                </div>
              </div>
            );
          })}
        </div>

        {filteredStudents.length === 0 && (
          <div className="text-center py-12 border border-dashed border-slate-300 dark:border-slate-700 rounded-lg mt-4">
            <UserSquare2 className="mx-auto h-12 w-12 text-slate-400 dark:text-slate-500" />
            <h3 className="mt-2 text-sm font-medium text-slate-900 dark:text-white">Nenhum aluno encontrado</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Tente ajustar seus filtros de busca
            </p>
          </div>
        )}
      </div>

      {selectedStudent && (
        <StudentProfile
          student={students.find(s => s.id === selectedStudent)!}
          onClose={() => setSelectedStudent(null)}
        />
      )}
    </Layout>
  );
};

export default StudentProfiles;
