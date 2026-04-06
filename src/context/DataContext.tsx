import { useAuth } from './AuthContext';
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import {
  Class,
  Student,
  AttendanceRecord,
  AttendanceStatus,
  AttendanceSummary,
  AbsenteeRanking,
  ChurnData,
  TimeFrame,
} from '../types';

interface DataContextType {
  classes: Class[];
  addClass: (name: string) => Promise<void>;
  getClass: (id: string) => Class | undefined;
  deleteClass: (id: string) => Promise<void>;
  students: Student[];
  addStudent: (studentData: Omit<Student, 'id' | 'active' | 'churn' | 'deleted'>) => Promise<void>;
  updateStudent: (id: string, updatedData: Partial<Student>) => Promise<void>;
  deleteStudent: (id: string, withChurn: boolean) => Promise<void>;
  toggleStudentStatus: (id: string) => Promise<void>;
  changeStudentClass: (studentId: string, newClassId: string) => Promise<void>;
  getStudentsByClass: (classId: string) => Student[];
  getActiveStudentsByClass: (classId: string) => Student[];
  getStudent: (id: string) => Student | undefined;
  attendanceRecords: AttendanceRecord[];
  recordAttendance: (studentId: string, classId: string, date: string, status: AttendanceStatus) => Promise<void>;
  getAttendanceByStudentAndDate: (studentId: string, date: string) => AttendanceRecord | undefined;
  getAttendanceByClassAndDate: (classId: string, date: string) => AttendanceRecord[];
  getStudentAttendanceSummary: (studentId: string) => AttendanceSummary;
  getStudentAttendanceHistory: (studentId: string) => AttendanceRecord[];
  getAbsenteeRanking: () => AbsenteeRanking[];
  getTopAbsentees: (limit: number) => AbsenteeRanking[];
  getChurnData: (timeFrame: TimeFrame, classId: string) => ChurnData[];
  loading: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const [classes, setClasses] = useState<Class[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id || authLoading) return;

    const loadData = async () => {
      try {
        setLoading(true);
        const { data: classesData, error: classesError } = await supabase
          .from('classes')
          .select('*')
          .eq('user_id', user.id)
          .eq('active', true)
          .order('created_at', { ascending: true });

        if (classesError) throw classesError;

        const mappedClasses = classesData?.map(cls => ({
          id: cls.id,
          name: cls.name
        })) || [];
        setClasses(mappedClasses);

        const { data: studentsData, error: studentsError } = await supabase
          .from('students')
          .select('*')
          .eq('user_id', user.id)
          .neq('status', 'deleted_no_churn') // Excluir apenas os deletados sem churn
          .order('created_at', { ascending: true });

        if (studentsError) throw studentsError;

        const mappedStudents = studentsData?.map(student => ({
          id: student.id,
          name: student.name,
          classId: student.class_id,
          active: student.status === 'active',
          phone: student.phone,
          cpf: student.cpf,
          birthDate: student.birth_date,
          enrollmentDate: student.enrollment_date,
          terminationDate: student.termination_date,
          notes: student.notes,
          churn: student.churn || false
        })) || [];
        setStudents(mappedStudents);

        const { data: attendanceData, error: attendanceError } = await supabase
          .from('attendance')
          .select('*')
          .eq('user_id', user.id)
          .order('date', { ascending: false });

        if (attendanceError) throw attendanceError;

        const mappedAttendance = attendanceData?.map(record => ({
          id: record.id,
          studentId: record.student_id,
          classId: record.class_id,
          date: record.date,
          status: record.status
        })) || [];
        setAttendanceRecords(mappedAttendance);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user?.id, authLoading]);

  const addClass = async (name: string) => {
    if (!user?.id) return;

    try {
      const { data, error } = await supabase
        .from('classes')
        .insert([{ name, user_id: user.id }])
        .select()
        .single();

      if (error) throw error;

      const newClass = { id: data.id, name: data.name };
      setClasses(prev => [...prev, newClass]);
    } catch (error) {
      console.error('Error adding class:', error);
      throw error;
    }
  };

  const getClass = (id: string) => classes.find(c => c.id === id);

  const deleteClass = async (id: string) => {
    if (!user?.id) return;

    try {
      const { error } = await supabase
        .from('classes')
        .update({ active: false })
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw error;

      setClasses(prev => prev.filter(c => c.id !== id));
      setStudents(prev => prev.filter(s => s.classId !== id));
      setAttendanceRecords(prev => prev.filter(r => r.classId !== id));
    } catch (error) {
      console.error('Error deleting class:', error);
      throw error;
    }
  };

  const addStudent = async (data: Omit<Student, 'id' | 'active' | 'churn' | 'deleted'>) => {
    if (!user?.id) return;

    try {
      console.log('📤 Adicionando aluno:', data);

      const phoneValue = data.phone?.trim();
      const { data: studentData, error } = await supabase
        .from('students')
        .insert([{
          name: data.name,
          class_id: data.classId,
          phone: phoneValue || null,
          cpf: data.cpf || null,
          birth_date: data.birthDate || null,
          enrollment_date: data.enrollmentDate || null,
          notes: data.notes || null,
          user_id: user.id,
          status: 'active',
          churn: false
        }])
        .select()
        .single();

      if (error) throw error;

      console.log('✅ Aluno adicionado no banco:', studentData);

      const newStudent: Student = {
        id: studentData.id,
        name: studentData.name,
        classId: studentData.class_id,
        active: true,
        phone: studentData.phone,
        cpf: studentData.cpf,
        birthDate: studentData.birth_date,
        enrollmentDate: studentData.enrollment_date,
        notes: studentData.notes,
        churn: false
      };

      setStudents(prev => [...prev, newStudent]);
      console.log('✅ Estado atualizado com sucesso');
    } catch (error) {
      console.error('❌ Erro ao adicionar aluno:', error);
      throw error;
    }
  };

  const updateStudent = async (id: string, updated: Partial<Student>) => {
    if (!user?.id) return;

    try {
      const updateData: any = {};
      if (updated.name) updateData.name = updated.name;
      if (updated.phone !== undefined) {
        const phoneValue = updated.phone?.trim();
        updateData.phone = phoneValue || null;
      }
      if (updated.cpf !== undefined) updateData.cpf = updated.cpf || null;
      if (updated.birthDate !== undefined) updateData.birth_date = updated.birthDate || null;
      if (updated.enrollmentDate !== undefined) updateData.enrollment_date = updated.enrollmentDate || null;
      if (updated.notes !== undefined) updateData.notes = updated.notes || null;
      if (updated.active !== undefined) updateData.status = updated.active ? 'active' : 'inactive';
      if (updated.terminationDate !== undefined) updateData.termination_date = updated.terminationDate || null;
      if (updated.churn !== undefined) updateData.churn = updated.churn;

      const { error } = await supabase
        .from('students')
        .update(updateData)
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw error;

      setStudents(prev => prev.map(s => (s.id === id ? { ...s, ...updated } : s)));
    } catch (error) {
      console.error('Error updating student:', error);
      throw error;
    }
  };

  const deleteStudent = async (id: string, withChurn: boolean) => {
    if (!user?.id) return;

    try {
      if (withChurn) {
        // Marcar como churn e inativo, mas manter no banco para estatísticas
        const terminationDate = new Date().toISOString().split('T')[0];
        
        const { error } = await supabase
          .from('students')
          .update({ 
            status: 'inactive',
            churn: true,
            termination_date: terminationDate
          })
          .eq('id', id)
          .eq('user_id', user.id);

        if (error) throw error;

        // Atualizar no estado local
        setStudents(prev => prev.map(s => 
          s.id === id 
            ? { ...s, active: false, churn: true, terminationDate }
            : s
        ));
      } else {
        // Excluir sem churn - marcar como deleted_no_churn
        const { error } = await supabase
          .from('students')
          .update({ status: 'deleted_no_churn' })
          .eq('id', id)
          .eq('user_id', user.id);

        if (error) throw error;

        // Remover do estado local
        setStudents(prev => prev.filter(s => s.id !== id));
        setAttendanceRecords(prev => prev.filter(r => r.studentId !== id));
      }
    } catch (error) {
      console.error('Error deleting student:', error);
      throw error;
    }
  };

  const toggleStudentStatus = async (id: string) => {
    if (!user?.id) return;

    const student = students.find(s => s.id === id);
    if (!student) return;

    const newStatus = !student.active;
    const terminationDate = newStatus ? undefined : new Date().toISOString().split('T')[0];

    await updateStudent(id, {
      active: newStatus,
      terminationDate
    });
  };

  const changeStudentClass = async (studentId: string, newClassId: string) => {
    if (!user?.id) return;

    try {
      const { error } = await supabase
        .from('students')
        .update({ class_id: newClassId })
        .eq('id', studentId)
        .eq('user_id', user.id);

      if (error) throw error;

      setStudents(prev => prev.map(s => 
        s.id === studentId ? { ...s, classId: newClassId } : s
      ));
    } catch (error) {
      console.error('Error changing student class:', error);
      throw error;
    }
  };

  const getStudentsByClass = (classId: string) => students.filter(s => s.classId === classId);
  const getActiveStudentsByClass = (classId: string) =>
    students.filter(s => s.classId === classId && s.active);
  const getStudent = (id: string) => students.find(s => s.id === id);

  const recordAttendance = async (studentId: string, classId: string, date: string, status: AttendanceStatus) => {
    if (!user?.id) return;

    try {
      const { data, error } = await supabase
        .from('attendance')
        .upsert([{
          student_id: studentId,
          class_id: classId,
          date,
          status,
          user_id: user.id
        }], {
          onConflict: 'student_id,date'
        })
        .select()
        .single();

      if (error) throw error;

      const newRecord: AttendanceRecord = {
        id: data.id,
        studentId: data.student_id,
        classId: data.class_id,
        date: data.date,
        status: data.status
      };

      setAttendanceRecords(prev => {
        const existing = prev.find(r => r.studentId === studentId && r.date === date);
        if (existing) {
          return prev.map(r => 
            r.studentId === studentId && r.date === date ? newRecord : r
          );
        } else {
          return [...prev, newRecord];
        }
      });
    } catch (error) {
      console.error('Error recording attendance:', error);
      throw error;
    }
  };

  const getAttendanceByStudentAndDate = (studentId: string, date: string) =>
    attendanceRecords.find(r => r.studentId === studentId && r.date === date);

  const getAttendanceByClassAndDate = (classId: string, date: string) =>
    attendanceRecords.filter(r => r.classId === classId && r.date === date);

  const getStudentAttendanceHistory = (studentId: string) =>
    attendanceRecords.filter(r => r.studentId === studentId);

  const getStudentAttendanceSummary = (studentId: string): AttendanceSummary => {
    const records = attendanceRecords.filter(r => r.studentId === studentId);
    const present = records.filter(r => r.status === 'present').length;
    const absent = records.filter(r => r.status === 'absent').length;
    const justified = records.filter(r => r.status === 'justified').length;
    const total = records.length;

    return {
      present,
      absent,
      justified,
      total,
      percentPresent: total > 0 ? (present / total) * 100 : 0,
    };
  };

  const getAbsenteeRanking = (): AbsenteeRanking[] => {
    const ranking: AbsenteeRanking[] = [];
    students.forEach(s => {
      if (s.active) { // Apenas alunos ativos
        const absences = attendanceRecords.filter(r => r.studentId === s.id && r.status === 'absent').length;
        if (absences > 0) ranking.push({ student: s, absences });
      }
    });
    return ranking.sort((a, b) => b.absences - a.absences);
  };

  const getTopAbsentees = (limit: number): AbsenteeRanking[] => getAbsenteeRanking().slice(0, limit);

  const getChurnData = (timeFrame: TimeFrame, classId: string): ChurnData[] => {
    const now = new Date();
    const periods: { start: Date; end: Date; label: string }[] = [];

    if (timeFrame === 'month') {
      for (let i = 5; i >= 0; i--) {
        const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
        periods.push({
          start,
          end,
          label: start.toLocaleString('default', { month: 'short', year: 'numeric' }),
        });
      }
    } else {
      for (let i = 5; i >= 0; i--) {
        const start = new Date(now.getFullYear() - i, 0, 1);
        const end = new Date(now.getFullYear() - i + 1, 0, 0);
        periods.push({ start, end, label: start.getFullYear().toString() });
      }
    }

    return periods.map(period => {
      const filtered = classId === 'all' ? students : students.filter(s => s.classId === classId);
      
      // Alunos que estavam ativos durante o período (matriculados antes ou durante)
      const studentsInPeriod = filtered.filter(s => {
        const enrollmentDate = new Date(s.enrollmentDate || '1970-01-01');
        return enrollmentDate <= period.end;
      });

      // Alunos que saíram (churn) durante o período - apenas os que realmente saíram
      const churnedStudents = studentsInPeriod.filter(s => {
        // Deve ter data de término E não estar ativo
        if (!s.terminationDate || s.active) return false;
        const terminationDate = new Date(s.terminationDate);
        const enrollmentDate = new Date(s.enrollmentDate || '1970-01-01');
        // Deve ter sido matriculado antes do fim do período e saído durante o período
        return enrollmentDate <= period.end && terminationDate >= period.start && terminationDate <= period.end;
      });

      // Alunos que permaneceram ativos (não saíram durante o período)
      const retainedStudents = studentsInPeriod.filter(s => {
        const enrollmentDate = new Date(s.enrollmentDate || '1970-01-01');
        
        // Se foi matriculado após o período, não conta
        if (enrollmentDate > period.end) return false;
        
        // Se está ativo, foi retido
        if (s.active) return true;
        
        // Se tem data de término, só foi retido se saiu APÓS o período
        if (s.terminationDate) {
          const terminationDate = new Date(s.terminationDate);
          return terminationDate > period.end;
        }
        
        return false;
      });

      // Base de cálculo: alunos que estavam no sistema durante o período
      const totalStudents = studentsInPeriod.length;

      const retainedCount = retainedStudents.length;
      const churnedCount = churnedStudents.length;

      // Calcular taxas
      const retentionRate = totalStudents > 0 ? (retainedCount / totalStudents) * 100 : 0;
      const churnRate = totalStudents > 0 ? (churnedCount / totalStudents) * 100 : 0;

      return {
        period: period.label,
        retentionRate: Math.round(retentionRate * 100) / 100,
        churnRate: Math.round(churnRate * 100) / 100,
        activeStudents: retainedCount,
        inactiveStudents: churnedCount,
        totalStudents: totalStudents,
      };
    });
  };

  return (
    <DataContext.Provider
      value={{
        classes,
        addClass,
        getClass,
        deleteClass,
        students,
        addStudent,
        updateStudent,
        deleteStudent,
        toggleStudentStatus,
        changeStudentClass,
        getStudentsByClass,
        getActiveStudentsByClass,
        getStudent,
        attendanceRecords,
        recordAttendance,
        getAttendanceByStudentAndDate,
        getAttendanceByClassAndDate,
        getStudentAttendanceSummary,
        getStudentAttendanceHistory,
        getAbsenteeRanking,
        getTopAbsentees,
        getChurnData,
        loading,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = (): DataContextType => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
