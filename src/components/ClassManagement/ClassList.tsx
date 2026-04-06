import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Eye, Trash2 } from 'lucide-react';
import { useData } from '../../context/DataContext';

const ClassList: React.FC = () => {
  const { classes, getStudentsByClass, deleteClass } = useData();
  
  const handleDeleteClass = (classId: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta turma?')) {
      deleteClass(classId);
    }
  };
  
  if (classes.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="text-center py-8">
          <Users className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-500 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">Nenhuma turma cadastrada</h3>
          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Cadastre uma nova turma para começar a gerenciar a frequência.
          </p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white">Turmas Cadastradas</h2>
      </div>
      <ul className="divide-y divide-gray-200 dark:divide-gray-700">
        {classes.map(cls => {
          const studentCount = getStudentsByClass(cls.id).length;
          
          return (
            <li key={cls.id} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white">{cls.name}</h3>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {studentCount} {studentCount === 1 ? 'aluno' : 'alunos'}
                  </p>
                </div>
                <div className="flex items-center space-x-4">
                  <Link
                    to={`/students?classId=${cls.id}`}
                    className="flex items-center text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 text-sm font-medium"
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    Visualizar alunos
                  </Link>
                  <button
                    onClick={() => handleDeleteClass(cls.id)}
                    className="flex items-center text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 text-sm font-medium"
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    Excluir
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default ClassList;
