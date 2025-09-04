import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface Appointment {
  id: number;
  patient: {
    id: number;
    firstName: string;
    lastName: string;
  };
  doctor: {
    id: number;
    firstName: string;
    lastName: string;
    specialty: {
      name: string;
    };
  };
  appointmentDate: string;
  status: string;
  reason: string;
  createdAt: string;
}

interface AppointmentsResponse {
  content: Appointment[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

const AdminAppointmentsManagement: React.FC = () => {
  const [appointments, setAppointments] = useState<AppointmentsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteLoading, setDeleteLoading] = useState<number | null>(null);

  useEffect(() => {
    fetchAppointments();
  }, [page, statusFilter]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params = new URLSearchParams({
        page: page.toString(),
        size: '10',
        sortBy: 'appointmentDate',
        sortDir: 'desc'
      });
      
      if (statusFilter) {
        params.append('status', statusFilter);
      }

      const response = await axios.get(`http://localhost:8080/api/admin/appointments?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAppointments(response.data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteAppointment = async (appointmentId: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce rendez-vous ? Cette action est irréversible.')) {
      return;
    }

    try {
      setDeleteLoading(appointmentId);
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:8080/api/admin/appointments/${appointmentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      fetchAppointments();
    } catch (error) {
      console.error('Error deleting appointment:', error);
      alert('Erreur lors de la suppression du rendez-vous');
    } finally {
      setDeleteLoading(null);
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'EN_ATTENTE': return 'bg-warning';
      case 'CONFIRME': return 'bg-success';
      case 'DECLINE': return 'bg-danger';
      case 'ANNULE': return 'bg-secondary';
      case 'TERMINE': return 'bg-info';
      default: return 'bg-light text-dark';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'EN_ATTENTE': return 'En attente';
      case 'CONFIRME': return 'Confirmé';
      case 'DECLINE': return 'Décliné';
      case 'ANNULE': return 'Annulé';
      case 'TERMINE': return 'Terminé';
      default: return status;
    }
  };

  if (loading && !appointments) {
    return (
      <div className="d-flex justify-content-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Chargement...</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Gestion des rendez-vous</h2>
        <div className="d-flex gap-2">
          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(0);
            }}
            style={{ width: 'auto' }}
          >
            <option value="">Tous les statuts</option>
            <option value="EN_ATTENTE">En attente</option>
            <option value="CONFIRME">Confirmé</option>
            <option value="DECLINE">Décliné</option>
            <option value="ANNULE">Annulé</option>
            <option value="TERMINE">Terminé</option>
          </select>
          <button
            className="btn btn-outline-primary"
            onClick={fetchAppointments}
            disabled={loading}
          >
            <i className="fas fa-sync-alt me-1"></i>
            Actualiser
          </button>
        </div>
      </div>

      {appointments && (
        <>
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">
                <i className="fas fa-calendar-alt me-2"></i>
                Rendez-vous ({appointments.totalElements})
              </h5>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-striped mb-0 text-secondary  text-secondary ">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Patient</th>
                      <th>Médecin</th>
                      <th>Spécialité</th>
                      <th>Date du RDV</th>
                      <th>Statut</th>
                      <th>Motif</th>
                      <th>Créé le</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.content.map((appointment) => (
                      <tr key={appointment.id}>
                        <td>{appointment.id}</td>
                        <td>
                          <strong>
                            {appointment.patient.firstName} {appointment.patient.lastName}
                          </strong>
                        </td>
                        <td>
                          Dr. {appointment.doctor.firstName} {appointment.doctor.lastName}
                        </td>
                        <td>{appointment.doctor.specialty.name}</td>
                        <td>
                          {new Date(appointment.appointmentDate).toLocaleString('fr-FR')}
                        </td>
                        <td>
                          <span className={`badge ${getStatusBadgeClass(appointment.status)}`}>
                            {getStatusLabel(appointment.status)}
                          </span>
                        </td>
                        <td>
                          <span title={appointment.reason}>
                            {appointment.reason.length > 30 
                              ? `${appointment.reason.substring(0, 30)}...` 
                              : appointment.reason}
                          </span>
                        </td>
                        <td>
                          {new Date(appointment.createdAt).toLocaleDateString('fr-FR')}
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => deleteAppointment(appointment.id)}
                            disabled={deleteLoading === appointment.id}
                          >
                            {deleteLoading === appointment.id ? (
                              <span className="spinner-border spinner-border-sm me-1"></span>
                            ) : (
                              <i className="fas fa-trash me-1"></i>
                            )}
                            Supprimer
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Pagination */}
          {appointments.totalPages > 1 && (
            <nav className="mt-4">
              <ul className="pagination justify-content-center">
                <li className={`page-item ${page === 0 ? 'disabled' : ''}`}>
                  <button
                    className="page-link"
                    onClick={() => setPage(page - 1)}
                    disabled={page === 0}
                  >
                    Précédent
                  </button>
                </li>
                
                {Array.from({ length: appointments.totalPages }, (_, i) => (
                  <li key={i} className={`page-item ${page === i ? 'active' : ''}`}>
                    <button
                      className="page-link"
                      onClick={() => setPage(i)}
                    >
                      {i + 1}
                    </button>
                  </li>
                ))}
                
                <li className={`page-item ${page === appointments.totalPages - 1 ? 'disabled' : ''}`}>
                  <button
                    className="page-link"
                    onClick={() => setPage(page + 1)}
                    disabled={page === appointments.totalPages - 1}
                  >
                    Suivant
                  </button>
                </li>
              </ul>
            </nav>
          )}
        </>
      )}
    </div>
  );
};

export default AdminAppointmentsManagement;
