import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import AdminDashboard from '../../components/admin/AdminDashboard';
import AdminUsersManagement from '../../components/admin/AdminUsersManagement';
import AdminAppointmentsManagement from '../../components/admin/AdminAppointmentsManagement';
import AdminCreateUser from '../../components/admin/AdminCreateUser';

const AdminPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return <Navigate to="/login" replace />;
  }

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return <AdminDashboard />;
      case 'users':
        return <AdminUsersManagement />;
      case 'appointments':
        return <AdminAppointmentsManagement />;
      case 'create-user':
        return <AdminCreateUser />;
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-md-3 col-lg-2 d-md-block sidebar">
          <div className="position-sticky pt-3">
            <h5 className="sidebar-heading d-flex justify-content-between align-items-center px-3 mt-4 mb-1 secondary-color">
              <span>Administration</span>
            </h5>
            <ul className="nav flex-column">
              <li className="nav-item">
                <button
                  className={`nav-link btn btn-link text-start w-100 ${activeTab === 'dashboard' ? 'active' : ''}`}
                  onClick={() => setActiveTab('dashboard')}
                >
                  <i className="fas fa-tachometer-alt me-2"></i>
                  Tableau de bord
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link btn btn-link text-start w-100 ${activeTab === 'users' ? 'active' : ''}`}
                  onClick={() => setActiveTab('users')}
                >
                  <i className="fas fa-users me-2"></i>
                  Gestion des utilisateurs
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link btn btn-link text-start w-100 ${activeTab === 'appointments' ? 'active' : ''}`}
                  onClick={() => setActiveTab('appointments')}
                >
                  <i className="fas fa-calendar-alt me-2"></i>
                  Gestion des rendez-vous
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link btn btn-link text-start w-100 ${activeTab === 'create-user' ? 'active' : ''}`}
                  onClick={() => setActiveTab('create-user')}
                >
                  <i className="fas fa-user-plus me-2"></i>
                  Créer un utilisateur
                </button>
              </li>
            </ul>
          </div>
        </div>

        <main className="col-md-9 ms-sm-auto col-lg-10 px-md-4">
          <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 border-bottom">
            <h1 className="h2">Interface d'administration</h1>
            <div className="btn-toolbar mb-2 mb-md-0">
              <div className="btn-group me-2">
                <span className="secondary-color">Connecté en tant que: {user?.email}</span>
              </div>
            </div>
          </div>

          {renderActiveTab()}
        </main>
      </div>
    </div>
  );
};

export default AdminPage;
