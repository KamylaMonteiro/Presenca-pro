import React, { useState } from 'react';
import { PlusCircle, Loader } from 'lucide-react';
import { useData } from '../../context/DataContext';

const ClassForm: React.FC = () => {
  const { addClass, loading: dataLoading } = useData();
  const [className, setClassName] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!className.trim()) {
      setError('O nome da turma é obrigatório');
      return;
    }
    
    setIsSubmitting(true);
    setError('');

    try {
      await addClass(className.trim());
      setClassName('');
    } catch (error) {
      setError('Erro ao criar turma. Tente novamente.');
      console.error('Error adding class:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (dataLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
        <div className="flex items-center justify-center py-8">
          <Loader className="w-6 h-6 animate-spin text-emerald-600" />
        </div>
      </div>
    );
  }
  
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 sm:p-6 mb-6">
      <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Cadastrar Nova Turma</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label
            htmlFor="className"
            className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2"
          >
            Nome da Turma
          </label>
          <input
            type="text"
            id="className"
            value={className}
            onChange={e => setClassName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 dark:bg-gray-700 dark:text-white text-sm sm:text-base"
            placeholder="Ex: Turma A"
            disabled={isSubmitting}
          />
          {error && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>}
        </div>
        
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center justify-center w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-medium py-2 px-4 rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 text-sm sm:text-base"
        >
          {isSubmitting ? (
            <>
              <Loader className="w-5 h-5 mr-2 animate-spin" />
              Criando...
            </>
          ) : (
            <>
              <PlusCircle className="w-5 h-5 mr-2" />
              Criar Turma
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default ClassForm;
