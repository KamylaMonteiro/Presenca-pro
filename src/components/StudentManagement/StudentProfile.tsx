import React, { useState, useEffect } from 'react';
import { format, isValid, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  User, Phone, Calendar, School, Clock, FileText, 
  UserMinus, UserPlus, Trash2, RefreshCw, X, CheckCircle 
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { Student } from '../../types';

interface StudentProfileProps {
  student: Student;
  onClose: () => void;
}

const StudentProfile: React.FC<StudentProfileProps> = ({ student, onClose }) => {
  const { classes, updateStudent, deleteStudent, toggleStudentStatus, changeStudentClass } = useData();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: student.name,
    phone: student.phone || '',
    cpf: student.cpf || '',
    birthDate: student.birthDate || '',
    classId: student.classId,
    enrollmentDate: student.enrollmentDate || '',
    notes: student.notes || '',
  });
  const [classChangeSuccess, setClassChangeSuccess] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (classChangeSuccess) {
      const timer = setTimeout(() => {
        setClassChangeSuccess(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [classChangeSuccess]);

  useEffect(() => {
    if (saveSuccess) {
      const timer = setTimeout(() => {
        setSaveSuccess(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [saveSuccess]);

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return 'Não informado';
    const parsedDate = parseISO(dateString);
    return isValid(parsedDate) ? format(parsedDate, 'dd/MM/yyyy', { locale: ptBR }) : 'Data inválida';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      console.log('Submitting form data:', formData);
      await updateStudent(student.id, formData);
      setSaveSuccess(true);
      setError(null);
      setIsEditing(false);
    } catch (err) {
      console.error('Error updating student:', err);
      setError(err instanceof Error ? err.message : 'Erro ao salvar as alterações. Tente novamente.');
    }
  };

  const handleDelete = (withChurn: boolean) => {
    const message = withChurn
      ? 'Tem certeza que deseja excluir este aluno permanentemente com registro de churn?'
      : 'Tem certeza que deseja excluir este aluno permanentemente sem registro de churn?';
    if (window.confirm(message)) {
      deleteStudent(student.id, withChurn);
      onClose();
    }
  };

  const handleToggleStatus = () => {
    const action = student.active ? 'inativar' : 'ativar';
    if (window.confirm(`Tem certeza que deseja ${action} este aluno?`)) {
      toggleStudentStatus(student.id);
      onClose();
    }
  };

  const handleClassChange = (newClassId: string) => {
    setFormData({ ...formData, classId: newClassId });
    changeStudentClass(student.id, newClassId);
    setClassChangeSuccess(true);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-700 transition-colors duration-200">
        <div className="p-6 sm:p-8">
          <div className="flex justify-between items-center mb-8 border-b border-slate-200 dark:border-slate-700 pb-4">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Perfil do Aluno</h2>
            <button onClick={onClose} className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full">
              <X className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="space-y-6">
              <div>
                <label className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  <User className="w-4 h-4 mr-2" /> Nome Completo
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-emerald-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white transition-colors"
                  />
                ) : (
                  <p className="text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-900/50 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700/50">{student.name}</p>
                )}
              </div>

              <div>
                <label className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  <Phone className="w-4 h-4 mr-2" /> Telefone
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-emerald-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white transition-colors"
                    placeholder="Ex: (11) 98765-4321"
                  />
                ) : (
                  <p className="text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-900/50 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700/50">{student.phone || 'Não informado'}</p>
                )}
              </div>

              <div>
                <label className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  <Calendar className="w-4 h-4 mr-2" /> Data de Nascimento
                </label>
                {isEditing ? (
                  <input
                    type="date"
                    value={formData.birthDate}
                    onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-emerald-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white transition-colors"
                  />
                ) : (
                  <p className="text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-900/50 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700/50">{formatDate(student.birthDate)}</p>
                )}
              </div>

              <div>
                <label className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  <School className="w-4 h-4 mr-2" /> Turma
                </label>
                {isEditing ? (
                  <select
                    value={formData.classId}
                    onChange={(e) => handleClassChange(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-emerald-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white transition-colors"
                  >
                    {classes.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-900/50 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700/50">
                    {classes.find(c => c.id === student.classId)?.name || 'Não informada'}
                  </p>
                )}
              </div>

              {student.terminationDate && (
                <div>
                  <label className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    <Clock className="w-4 h-4 mr-2" /> Data de Encerramento
                  </label>
                  <p className="text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-900/50 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700/50">{formatDate(student.terminationDate)}</p>
                </div>
              )}

              <div>
                <label className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  <Clock className="w-4 h-4 mr-2" /> Data de Inscrição
                </label>
                {isEditing ? (
                  <input
                    type="date"
                    value={formData.enrollmentDate}
                    onChange={(e) => setFormData({ ...formData, enrollmentDate: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-emerald-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white transition-colors"
                  />
                ) : (
                  <p className="text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-900/50 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700/50">{formatDate(student.enrollmentDate)}</p>
                )}
              </div>

              <div>
                <label className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  <FileText className="w-4 h-4 mr-2" /> Anotações
                </label>
                {isEditing ? (
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-emerald-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white transition-colors"
                    rows={4}
                  />
                ) : (
                  <p className="text-slate-900 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50 px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700/50 whitespace-pre-wrap min-h-[100px]">
                    {student.notes || <span className="text-slate-400 italic">Sem anotações</span>}
                  </p>
                )}
              </div>
            </div>

            {classChangeSuccess && (
              <div className="mt-6 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/50 rounded-lg flex items-center">
                <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mr-3 flex-shrink-0" />
                <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">Turma alterada com sucesso!</p>
              </div>
            )}

            {saveSuccess && (
              <div className="mt-6 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/50 rounded-lg flex items-center">
                <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mr-3 flex-shrink-0" />
                <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">Alterações salvas com sucesso!</p>
              </div>
            )}

            {error && (
              <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-lg flex items-center">
                <X className="w-5 h-5 text-red-600 dark:text-red-400 mr-3 flex-shrink-0" />
                <p className="text-sm font-medium text-red-800 dark:text-red-300">{error}</p>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleToggleStatus}
                className={`flex flex-1 sm:flex-none justify-center items-center px-4 py-2.5 transition-colors font-medium rounded-lg text-white ${
                  student.active 
                    ? 'bg-amber-500 hover:bg-amber-600 shadow-sm shadow-amber-500/20' 
                    : 'bg-emerald-600 hover:bg-emerald-700 shadow-sm shadow-emerald-500/20'
                }`}
              >
                {student.active ? (
                  <>
                    <UserMinus className="w-5 h-5 mr-2" /> Inativar Aluno
                  </>
                ) : (
                  <>
                    <UserPlus className="w-5 h-5 mr-2" /> Ativar Aluno
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleDelete(false)}
                className="flex flex-1 sm:flex-none justify-center items-center px-4 py-2.5 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors font-medium shadow-sm shadow-slate-500/20"
              >
                <Trash2 className="w-5 h-5 mr-2" /> Excluir (Sem Churn)
              </button>

              <div className="flex w-full sm:w-auto sm:ml-auto gap-3">
                {isEditing ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="flex-1 sm:flex-none justify-center items-center px-4 py-2.5 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="flex-1 sm:flex-none justify-center items-center px-6 py-2.5 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 transition-colors shadow-sm shadow-emerald-500/20"
                    >
                      Salvar
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="flex-1 sm:flex-none flex justify-center items-center px-6 py-2.5 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 transition-colors shadow-sm shadow-emerald-500/20"
                  >
                    <RefreshCw className="w-5 h-5 mr-2" /> Editar
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;
