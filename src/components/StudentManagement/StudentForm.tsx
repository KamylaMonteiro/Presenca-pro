import React, { useState, useEffect } from 'react';
import { PlusCircle, User, Phone, Calendar, School, FileText, Loader, CheckCircle } from 'lucide-react';
import { useData } from '../../context/DataContext';

interface StudentFormProps {
  defaultClassId?: string;
}

const StudentForm: React.FC<StudentFormProps> = ({ defaultClassId }) => {
  const { classes, addStudent, loading: dataLoading } = useData();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    birthDate: '',
    classId: defaultClassId || '',
    enrollmentDate: new Date().toISOString().split('T')[0],
    notes: ''
  });
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (defaultClassId) {
      setFormData(prev => ({ ...prev, classId: defaultClassId }));
    }
  }, [defaultClassId]);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        setSuccess(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('handleSubmit chamado');
    console.log('Form data:', formData);

    // Validate name
    if (!formData.name || formData.name.trim().length < 2) {
      setError('O nome do aluno deve ter pelo menos 2 caracteres');
      console.log('Erro: Nome inválido');
      return;
    }

    // Validate class
    if (!formData.classId) {
      setError('Selecione uma turma');
      console.log('Erro: Turma não selecionada');
      return;
    }

    // Check if addStudent exists
    if (!addStudent) {
      setError('Erro interno: função addStudent não disponível');
      console.error('addStudent function is not available');
      return;
    }

    setIsSubmitting(true);
    setError('');
    console.log('Iniciando submissão...');

    try {
      const studentData = {
        name: formData.name.trim(),
        phone: formData.phone.trim() || undefined,
        birthDate: formData.birthDate || undefined,
        classId: formData.classId,
        enrollmentDate: formData.enrollmentDate,
        notes: formData.notes.trim() || undefined
      };

      console.log('Dados a serem enviados:', studentData);
      await addStudent(studentData);
      console.log('Aluno cadastrado com sucesso');

      // Reset form and show success message
      setFormData({
        name: '',
        phone: '',
        birthDate: '',
        classId: defaultClassId || '',
        enrollmentDate: new Date().toISOString().split('T')[0],
        notes: ''
      });
      setSuccess(true);
    } catch (error) {
      console.error('Erro ao cadastrar aluno:', error);
      setError(`Erro ao cadastrar aluno: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    } finally {
      setIsSubmitting(false);
      console.log('Submissão finalizada');
    }
  };

  console.log('Classes disponíveis:', classes);
  console.log('Data loading:', dataLoading);
  console.log('AddStudent function:', addStudent);

  if (dataLoading) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 mb-6 border border-slate-200 dark:border-slate-700 transition-colors duration-200">
        <div className="flex items-center justify-center py-8">
          <Loader className="w-6 h-6 animate-spin text-emerald-600 dark:text-emerald-500" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-4 sm:p-6 mb-6 border border-slate-200 dark:border-slate-700 transition-colors duration-200">
      <h2 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Cadastrar Novo Aluno</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="name"
            className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-200 mb-2"
          >
            <User className="w-4 h-4 mr-2" />
            Nome Completo *
          </label>
          <input
            type="text"
            id="name"
            value={formData.name}
            onChange={e => {
              console.log('Nome alterado:', e.target.value);
              setFormData({ ...formData, name: e.target.value });
              if (error && e.target.value.trim().length >= 2) {
                setError('');
              }
            }}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-700 dark:text-white text-sm sm:text-base text-slate-900"
            placeholder=""
            disabled={isSubmitting}
            minLength={2}
            required
          />
          {formData.name.length > 0 && formData.name.length < 2 && (
            <p className="text-xs text-orange-600 mt-1">Mínimo de 2 caracteres</p>
          )}
        </div>

        <div>
          <label
            htmlFor="phone"
            className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-200 mb-2"
          >
            <Phone className="w-4 h-4 mr-2" />
            Telefone
          </label>
          <input
            type="tel"
            id="phone"
            value={formData.phone}
            onChange={e => {
              setFormData({ ...formData, phone: e.target.value });
            }}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-700 dark:text-white text-sm sm:text-base text-slate-900"
            placeholder=""
            disabled={isSubmitting}
          />
        </div>

        <div>
          <label
            htmlFor="birthDate"
            className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-200 mb-2"
          >
            <Calendar className="w-4 h-4 mr-2" />
            Data de Nascimento
          </label>
          <input
            type="date"
            id="birthDate"
            value={formData.birthDate}
            onChange={e => setFormData({ ...formData, birthDate: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-700 dark:text-white text-sm sm:text-base text-slate-900"
            disabled={isSubmitting}
          />
        </div>

        <div>
          <label
            htmlFor="classId"
            className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-200 mb-2"
          >
            <School className="w-4 h-4 mr-2" />
            Turma *
          </label>
          <select
            id="classId"
            value={formData.classId}
            onChange={e => {
              console.log('Turma selecionada:', e.target.value);
              setFormData({ ...formData, classId: e.target.value });
              if (error && e.target.value) {
                setError('');
              }
            }}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-700 dark:text-white text-sm sm:text-base text-slate-900"
            disabled={isSubmitting}
            required
          >
            <option value="">Selecione uma turma</option>
            {classes && classes.length > 0 ? (
              classes.map(cls => (
                <option key={cls.id} value={cls.id}>
                  {cls.name}
                </option>
              ))
            ) : (
              <option disabled>Nenhuma turma disponível</option>
            )}
          </select>
          {classes && classes.length === 0 && (
            <p className="text-xs text-orange-600 mt-1">
              Nenhuma turma cadastrada. Cadastre uma turma primeiro.
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="enrollmentDate"
            className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-200 mb-2"
          >
            <Calendar className="w-4 h-4 mr-2" />
            Data de Inscrição
          </label>
          <input
            type="date"
            id="enrollmentDate"
            value={formData.enrollmentDate}
            onChange={e => setFormData({ ...formData, enrollmentDate: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-700 dark:text-white text-sm sm:text-base text-slate-900"
            disabled={isSubmitting}
          />
        </div>

        <div>
          <label
            htmlFor="notes"
            className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-200 mb-2"
          >
            <FileText className="w-4 h-4 mr-2" />
            Anotações
          </label>
          <textarea
            id="notes"
            value={formData.notes}
            onChange={e => setFormData({ ...formData, notes: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-slate-700 dark:text-white text-sm sm:text-base text-slate-900"
            rows={4}
            placeholder="Observações sobre o aluno..."
            disabled={isSubmitting}
          />
        </div>

        {error && (
          <div className="p-3 bg-red-100 dark:bg-red-900/40 border border-red-400 dark:border-red-800 rounded">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        {success && (
          <div className="p-3 bg-emerald-100 dark:bg-emerald-900/40 border border-emerald-400 dark:border-emerald-800 rounded flex items-center">
            <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mr-2" />
            <p className="text-sm text-emerald-600 dark:text-emerald-400">Aluno cadastrado com sucesso!</p>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting || !formData.name.trim() || !formData.classId}
          onClick={() => console.log('Botão clicado')}
          className="flex items-center justify-center w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-medium py-2 px-4 rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800 text-sm sm:text-base"
        >
          {isSubmitting ? (
            <>
              <Loader className="w-5 h-5 mr-2 animate-spin" />
              Cadastrando...
            </>
          ) : (
            <>
              <PlusCircle className="w-5 h-5 mr-2" />
              Cadastrar Aluno
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default StudentForm;
