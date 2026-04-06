import React from 'react';
import Layout from '../components/Layout/Layout';
import ClassForm from '../components/ClassManagement/ClassForm';
import ClassList from '../components/ClassManagement/ClassList';

const Classes: React.FC = () => {
  return (
    <Layout title="Gerenciamento de Turmas">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-1">
          <ClassForm />
        </div>
        <div className="xl:col-span-2">
          <ClassList />
        </div>
      </div>
    </Layout>
  );
};

export default Classes;
