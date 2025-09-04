import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface DashboardStats {
  totalAppointments: number;
  upcomingAppointments: number;
  completedAppointments: number;
  favoritesDoctors: number;
}

const DashboardPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalAppointments: 0,
    upcomingAppointments: 0,
    completedAppointments: 0,
    favoritesDoctors: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      // Simulate API call for dashboard data
      setTimeout(() => {
        setStats({
          totalAppointments: 15,
          upcomingAppointments: 3,
          completedAppointments: 12,
          favoritesDoctors: 5
        });
        setLoading(false);
      }, 1000);
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-6 text-center">
            <i className="fas fa-lock fa-4x text-secondary mb-3"></i>
            <h3>Accès restreint</h3>
            <p className="text-secondary mb-4">
              Vous devez être connecté pour accéder à votre profil.
            </p>
            <a href="/login" className="btn btn-primary">
              Se connecter
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
          <p className="mt-3">Chargement de votre profil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      {/* Header */}
      <section className="bg-light py-4">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-8">
              <h1 className="h3 mb-1">
                Bonjour, {user?.firstName} {user?.lastName}
              </h1>
              <p className="text-secondary mb-0">
                Bienvenue sur votre profil MedTun
              </p>
            </div>
            <div className="col-lg-4 text-lg-end">
              <span className="badge bg-primary fs-6">
                {user?.role === 'DOCTOR' ? 'Médecin' : 'Patient'}
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="container py-5">
        <div className="row justify-content-center">
          {/* Profile Section */}
          <div className="col-lg-8">
            <div className="card">
              <div className="card-header">
                <h5 className="card-title mb-0">
                  <i className="fas fa-user me-2"></i>
                  Mon Profil
                </h5>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-md-4 text-center mb-3">
                    <img 
                      src="https://via.placeholder.com/120x120/0d6efd/ffffff?text=Profile" 
                      alt="Profile" 
                      className="rounded-circle mb-3"
                      width="120"
                      height="120"
                    />
                    <button className="btn btn-outline-primary btn-sm">
                      <i className="fas fa-camera me-1"></i>
                      Changer la photo
                    </button>
                  </div>
                  <div className="col-md-8">
                    <div className="row">
                      <div className="col-sm-6 mb-3">
                        <label className="form-label">Prénom</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          value={user?.firstName || ''} 
                          readOnly 
                        />
                      </div>
                      <div className="col-sm-6 mb-3">
                        <label className="form-label">Nom</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          value={user?.lastName || ''} 
                          readOnly 
                        />
                      </div>
                      <div className="col-sm-6 mb-3">
                        <label className="form-label">Email</label>
                        <input 
                          type="email" 
                          className="form-control" 
                          value={user?.email || ''} 
                          readOnly 
                        />
                      </div>
                      <div className="col-sm-6 mb-3">
                        <label className="form-label">Téléphone</label>
                        <input 
                          type="tel" 
                          className="form-control" 
                          value={user?.phoneNumber || ''} 
                          readOnly 
                        />
                      </div>
                      <div className="col-sm-6 mb-3">
                        <label className="form-label">Wilaya</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          value={user?.ville || ''} 
                          readOnly 
                        />
                      </div>
                      {user?.role === 'DOCTOR' && (
                        <>
                          <div className="col-sm-6 mb-3">
                            <label className="form-label">Spécialité</label>
                            <input 
                              type="text" 
                              className="form-control" 
                              value={user?.specialty?.name || ''} 
                              readOnly 
                            />
                          </div>
                          <div className="col-sm-6 mb-3">
                            <label className="form-label">Hôpital</label>
                            <input 
                              type="text" 
                              className="form-control" 
                              value={user?.hospital || ''} 
                              readOnly 
                            />
                          </div>
                        </>
                      )}
                    </div>
                    <Link to="/profile/edit" className="btn btn-primary">
                      <i className="fas fa-edit me-2"></i>
                      Modifier le profil
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
