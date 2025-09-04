import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

interface Appointment {
  id: number;
  patient?: {
    id: number;
    firstName: string;
    lastName: string;
    phoneNumber: string;
  };
  doctor?: {
    id: number;
    firstName: string;
    lastName: string;
    specialty: {
      name: string;
    };
    hospital: string;
    clinicAddress: string;
    clinicCity: string;
  };
  appointmentDate: string;
  durationMinutes: number;
  status: 'EN_ATTENTE' | 'CONFIRME' | 'DECLINE' | 'ANNULE' | 'TERMINE';
  reason: string;
  notes?: string;
  declineReason?: string;
  cancelReason?: string;
  createdAt: string;
}

const AppointmentsPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past' | 'pending'>('pending');
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [declineReason, setDeclineReason] = useState('');
  const [showDeclineModal, setShowDeclineModal] = useState<number | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelModal, setShowCancelModal] = useState<number | null>(null);

  const isDoctorUser = user?.role === 'DOCTOR';

  useEffect(() => {
    if (isAuthenticated) {
      fetchAppointments();
    }
  }, [isAuthenticated]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/appointments');
      setAppointments(response.data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const confirmAppointment = async (appointmentId: number) => {
    try {
      setActionLoading(appointmentId);
      await axios.put(`/appointments/${appointmentId}/confirm`);
      fetchAppointments(); // Refresh appointments
    } catch (error) {
      console.error('Error confirming appointment:', error);
      alert('Erreur lors de la confirmation du rendez-vous');
    } finally {
      setActionLoading(null);
    }
  };

  const declineAppointment = async (appointmentId: number) => {
    if (!declineReason.trim()) {
      alert('Veuillez fournir une raison pour décliner le rendez-vous');
      return;
    }

    try {
      setActionLoading(appointmentId);
      await axios.put(`/appointments/${appointmentId}/decline`, {
        reason: declineReason
      });
      setShowDeclineModal(null);
      setDeclineReason('');
      fetchAppointments(); // Refresh appointments
    } catch (error) {
      console.error('Error declining appointment:', error);
      alert('Erreur lors du refus du rendez-vous');
    } finally {
      setActionLoading(null);
    }
  };

  const completeAppointment = async (appointmentId: number, notes?: string) => {
    try {
      setActionLoading(appointmentId);
      await axios.put(`/appointments/${appointmentId}/complete`, {
        notes: notes || ''
      });
      fetchAppointments(); // Refresh appointments
    } catch (error) {
      console.error('Error completing appointment:', error);
      alert('Erreur lors de la finalisation du rendez-vous');
    } finally {
      setActionLoading(null);
    }
  };

  const handleNewAppointment = () => {
    navigate('/doctors');
  };

  const cancelAppointment = async (appointmentId: number) => {
    if (!cancelReason.trim()) {
      alert('Veuillez fournir une raison pour annuler le rendez-vous');
      return;
    }

    try {
      setActionLoading(appointmentId);
      await axios.put(`/appointments/${appointmentId}/cancel`, {
        reason: cancelReason
      });
      setShowCancelModal(null);
      setCancelReason('');
      fetchAppointments(); // Refresh appointments
    } catch (error) {
      console.error('Error canceling appointment:', error);
      alert('Erreur lors de l\'annulation du rendez-vous');
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'CONFIRME':
        return <span className="badge bg-success">Confirmé</span>;
      case 'EN_ATTENTE':
        return <span className="badge bg-warning">En attente</span>;
      case 'DECLINE':
        return <span className="badge bg-danger">Décliné</span>;
      case 'ANNULE':
        return <span className="badge bg-warning">Annulé</span>;
      case 'TERMINE':
        return <span className="badge bg-secondary">Terminé</span>;
      default:
        return <span className="badge bg-light text-dark">{status}</span>;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isUpcoming = (appointment: Appointment) => {
    return new Date(appointment.appointmentDate) > new Date() && 
           appointment.status === 'CONFIRME';
  };

  const isPending = (appointment: Appointment) => {
    return appointment.status === 'EN_ATTENTE';
  };

  const isPast = (appointment: Appointment) => {
    return appointment.status === 'TERMINE' || appointment.status === 'DECLINE' || appointment.status === 'ANNULE';
  };

  const getFilteredAppointments = () => {
    switch (activeTab) {
      case 'upcoming':
        return appointments.filter(isUpcoming);
      case 'pending':
        return appointments.filter(isPending);
      case 'past':
        return appointments.filter(isPast);
      default:
        return appointments;
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-6 text-center">
            <i className="fas fa-lock fa-4x text-secondary mb-3"></i>
            <h3>Accès restreint</h3>
            <p className="text-secondary mb-4">
              Vous devez être connecté pour voir vos rendez-vous.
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
          <p className="mt-3">Chargement de vos rendez-vous...</p>
        </div>
      </div>
    );
  }

  const filteredAppointments = getFilteredAppointments();

  return (
    <div className="container mt-4">
      <div className="row">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>
              <i className="fas fa-calendar-alt text-primary me-2"></i>
              {isDoctorUser ? 'Mes Rendez-vous Patients' : 'Mes Rendez-vous'}
            </h2>
            {!isDoctorUser && (
              <button 
                className="btn btn-primary"
                onClick={handleNewAppointment}
              >
                <i className="fas fa-plus me-2"></i>
                Nouveau RDV
              </button>
            )}
          </div>

          {/* Navigation Tabs */}
          <ul className="nav nav-tabs mb-4">
            <li className="nav-item">
              <button 
                className={`nav-link ${activeTab === 'upcoming' ? 'active' : ''}`}
                onClick={() => setActiveTab('upcoming')}
              >
                <i className="fas fa-calendar-day me-2"></i>
                Confirmés
                <span className="badge bg-primary ms-2">
                  {appointments.filter(isUpcoming).length}
                </span>
              </button>
            </li>
            <li className="nav-item">
              <button 
                className={`nav-link ${activeTab === 'pending' ? 'active' : ''}`}
                onClick={() => setActiveTab('pending')}
              >
                <i className="fas fa-clock me-2"></i>
                En attente
                <span className="badge bg-warning ms-2">
                  {appointments.filter(isPending).length}
                </span>
              </button>
            </li>
            <li className="nav-item">
              <button 
                className={`nav-link ${activeTab === 'past' ? 'active' : ''}`}
                onClick={() => setActiveTab('past')}
              >
                <i className="fas fa-history me-2"></i>
                Historique
                <span className="badge bg-secondary ms-2">
                  {appointments.filter(isPast).length}
                </span>
              </button>
            </li>
          </ul>

          {/* Appointments List */}
          {filteredAppointments.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-calendar-times fa-4x text-secondary mb-3"></i>
              <h4>Aucun rendez-vous</h4>
              <p className="text-secondary">
                {activeTab === 'upcoming' && 'Vous n\'avez pas de rendez-vous confirmés à venir.'}
                {activeTab === 'pending' && 'Aucun rendez-vous en attente.'}
                {activeTab === 'past' && 'Aucun historique de rendez-vous.'}
              </p>
            </div>
          ) : (
            <div className="row">
              {filteredAppointments.map(appointment => (
                <div key={appointment.id} className="col-lg-6 mb-4">
                  <div className="card h-100 shadow-sm">
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <h5 className="card-title mb-0">
                          {isDoctorUser ? 
                            `${appointment.patient?.firstName} ${appointment.patient?.lastName}` :
                            `Dr. ${appointment.doctor?.firstName} ${appointment.doctor?.lastName}`
                          }
                        </h5>
                        {getStatusBadge(appointment.status)}
                      </div>
                      
                      <p className="text-primary fw-bold mb-2">
                        {isDoctorUser ? 
                          appointment.reason :
                          appointment.doctor?.specialty?.name
                        }
                      </p>
                      
                      <div className="mb-2">
                        <i className="fas fa-calendar text-secondary me-2"></i>
                        <span>{formatDate(appointment.appointmentDate)}</span>
                      </div>
                      
                      <div className="mb-2">
                        <i className="fas fa-clock text-secondary me-2"></i>
                        <span>{formatTime(appointment.appointmentDate)} ({appointment.durationMinutes} min)</span>
                      </div>
                      
                      {!isDoctorUser && (
                        <div className="mb-2">
                          <i className="fas fa-map-marker-alt text-secondary me-2"></i>
                          <span>{appointment.doctor?.clinicAddress}, {appointment.doctor?.clinicCity}</span>
                        </div>
                      )}

                      {isDoctorUser && appointment.patient?.phoneNumber && (
                        <div className="mb-2">
                          <i className="fas fa-phone text-secondary me-2"></i>
                          <span>{appointment.patient.phoneNumber}</span>
                        </div>
                      )}
                      
                      <div className="mb-3">
                        <i className="fas fa-notes-medical text-secondary me-2"></i>
                        <span className="text-secondary">{appointment.reason}</span>
                      </div>

                      {appointment.notes && (
                        <div className="alert alert-info small mb-3">
                          <i className="fas fa-info-circle me-2"></i>
                          {appointment.notes}
                        </div>
                      )}

                      {appointment.declineReason && (
                        <div className="alert alert-danger small mb-3">
                          <i className="fas fa-exclamation-triangle me-2"></i>
                          <strong>Raison du refus:</strong> {appointment.declineReason}
                        </div>
                      )}

                      {appointment.cancelReason && (
                        <div className="alert alert-warning small mb-3">
                          <i className="fas fa-ban me-2"></i>
                          <strong>Raison de l'annulation:</strong> {appointment.cancelReason}
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="d-flex gap-2 flex-wrap">
                        {isDoctorUser && appointment.status === 'EN_ATTENTE' && (
                          <>
                            <button 
                              className="btn btn-success btn-sm"
                              onClick={() => confirmAppointment(appointment.id)}
                              disabled={actionLoading === appointment.id}
                            >
                              {actionLoading === appointment.id ? (
                                <span className="spinner-border spinner-border-sm me-1"></span>
                              ) : (
                                <i className="fas fa-check me-1"></i>
                              )}
                              Confirmer
                            </button>
                            <button 
                              className="btn btn-danger btn-sm"
                              onClick={() => setShowDeclineModal(appointment.id)}
                            >
                              <i className="fas fa-times me-1"></i>
                              Décliner
                            </button>
                          </>
                        )}

                        {isDoctorUser && appointment.status === 'CONFIRME' && 
                         new Date(appointment.appointmentDate) < new Date() && (
                          <button 
                            className="btn btn-info btn-sm"
                            onClick={() => completeAppointment(appointment.id)}
                            disabled={actionLoading === appointment.id}
                          >
                            {actionLoading === appointment.id ? (
                              <span className="spinner-border spinner-border-sm me-1"></span>
                            ) : (
                              <i className="fas fa-check-circle me-1"></i>
                            )}
                            Terminer
                          </button>
                        )}

                        {!isDoctorUser && appointment.status === 'CONFIRME' && new Date(appointment.appointmentDate) > new Date() && (
                          <button 
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => setShowCancelModal(appointment.id)}
                          >
                            <i className="fas fa-times me-1"></i>
                            Annuler
                          </button>
                        )}

                        {!isDoctorUser && appointment.status === 'EN_ATTENTE' && new Date(appointment.appointmentDate) > new Date() && (
                          <button 
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => setShowCancelModal(appointment.id)}
                          >
                            <i className="fas fa-edit me-1"></i>
                            Modifier
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Decline Modal */}
      {showDeclineModal && (
        <div className="modal show d-block" tabIndex={-1} style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Décliner le rendez-vous</h5>
                <button 
                  type="button" 
                  className="btn-close"
                  onClick={() => {
                    setShowDeclineModal(null);
                    setDeclineReason('');
                  }}
                ></button>
              </div>
              <div className="modal-body">
                <p>Veuillez indiquer la raison pour laquelle vous déclinez ce rendez-vous :</p>
                <textarea
                  className="form-control"
                  rows={3}
                  value={declineReason}
                  onChange={(e) => setDeclineReason(e.target.value)}
                  placeholder="Raison du refus..."
                />
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowDeclineModal(null);
                    setDeclineReason('');
                  }}
                >
                  Annuler
                </button>
                <button 
                  type="button" 
                  className="btn btn-danger"
                  onClick={() => declineAppointment(showDeclineModal)}
                  disabled={actionLoading === showDeclineModal || !declineReason.trim()}
                >
                  {actionLoading === showDeclineModal ? (
                    <span className="spinner-border spinner-border-sm me-1"></span>
                  ) : (
                    <i className="fas fa-times me-1"></i>
                  )}
                  Décliner
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="modal show d-block" tabIndex={-1} style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Annuler le rendez-vous</h5>
                <button 
                  type="button" 
                  className="btn-close"
                  onClick={() => {
                    setShowCancelModal(null);
                    setCancelReason('');
                  }}
                ></button>
              </div>
              <div className="modal-body">
                <p>Veuillez indiquer la raison pour laquelle vous annulez ce rendez-vous :</p>
                <textarea
                  className="form-control"
                  rows={3}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Raison de l'annulation..."
                />
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowCancelModal(null);
                    setCancelReason('');
                  }}
                >
                  Fermer
                </button>
                <button 
                  type="button" 
                  className="btn btn-warning"
                  onClick={() => cancelAppointment(showCancelModal)}
                  disabled={actionLoading === showCancelModal || !cancelReason.trim()}
                >
                  {actionLoading === showCancelModal ? (
                    <span className="spinner-border spinner-border-sm me-1"></span>
                  ) : (
                    <i className="fas fa-ban me-1"></i>
                  )}
                  Annuler le RDV
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentsPage;
