import React from 'react';
import Layout from '../components/Layout/Layout';
import AttendanceForm from '../components/AttendanceManagement/AttendanceForm';

const Attendance: React.FC = () => {
  return (
    <Layout title="Registro de Presença">
      <AttendanceForm />
    </Layout>
  );
};

export default Attendance;
