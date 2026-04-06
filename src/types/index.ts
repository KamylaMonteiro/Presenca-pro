export type Class = {
  id: string;
  name: string;
};

export type Student = {
  id: string;
  name: string;
  classId: string;
  active: boolean;
  phone?: string;
  cpf?: string;
  birthDate?: string;
  enrollmentDate: string;
  terminationDate?: string;
  notes?: string;
  churn: boolean;
};

export type AttendanceStatus = 'present' | 'absent' | 'justified';

export type AttendanceRecord = {
  id: string;
  studentId: string;
  classId: string;
  date: string;
  status: AttendanceStatus;
};

export type AttendanceSummary = {
  present: number;
  absent: number;
  justified: number;
  total: number;
  percentPresent: number;
};

export type AbsenteeRanking = {
  student: Student;
  absences: number;
};

export type TimeFrame = 'day' | 'week' | 'month' | 'year';

export type ChurnData = {
  period: string;
  churnRate: number;
  retentionRate: number;
  activeStudents: number;
  inactiveStudents: number;
  totalStudents: number;
};