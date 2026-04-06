import React from 'react';
import { useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import StudentForm from '../components/StudentManagement/StudentForm';
import StudentList from '../components/StudentManagement/StudentList';

const Students: React.FC = () => {
  const [searchParams] = useSearchParams();
  const classId = searchParams.get('classId') || undefined;
  
  return (
    <Layout title="Gerenciamento de Alunos">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-1">
          <StudentForm defaultClassId={classId} />
        </div>
        <div className="xl:col-span-2">
          <StudentList classId={classId} />
        </div>
      </div>
    </Layout>
  );
};

export default Students;
