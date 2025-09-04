import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

interface Doctor {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  specialty: {
    id: number;
    name: string;
    description: string;
  };
  licenseNumber: string;
  qualifications: string;
  bio: string;
  consultationFee: number;
  yearsOfExperience: number;
  clinicAddress: string;
  clinicCity: string;
  clinicPostalCode: string;
  availableForAppointments: boolean;
}

const DoctorProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [appointmentReason, setAppointmentReason] = useState('');
  const [showBookingModal, setShowBookingModal] = useState(false);

  useEffect(() => {
    const fetchDoctor = async () => {
      if (id) {
        try {
          setLoading(true);
          setError('');
          const response = await axios.get(`http://localhost:8080/api/doctors/${id}`);
          setDoctor(response.data);
        } catch (error) {
          console.error('Error fetching doctor:', error);
          setError('Médecin non trouvé');
        } finally {
          setLoading(false);
        }
      }
    };

    fetchDoctor();
  }, [id]);

  const handleBookAppointment = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setShowBookingModal(true);
  };

  const handleSubmitAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate that appointment is not in the past
    const appointmentDateTime = new Date(`${selectedDate}T${selectedTime}:00`);
    const now = new Date();
    
    if (appointmentDateTime <= now) {
      alert('Vous ne pouvez pas prendre rendez-vous dans le passé. Veuillez choisir une date et heure futures.');
      return;
    }
    
    try {
      // Combine date and time into a single datetime string
      const appointmentDateTimeString = `${selectedDate}T${selectedTime}:00`;
      
      const appointmentData = {
        doctorId: parseInt(id!),
        appointmentDate: appointmentDateTimeString,
        durationMinutes: 30, // Default duration
        reason: appointmentReason
      };

      await axios.post('/appointments', appointmentData);
      
      alert('Rendez-vous demandé avec succès! Vous recevrez une confirmation.');
      setShowBookingModal(false);
      setSelectedDate('');
      setSelectedTime('');
      setAppointmentReason('');
    } catch (error) {
      console.error('Error creating appointment:', error);
      alert('Erreur lors de la création du rendez-vous. Veuillez réessayer.');
    }
  };

  if (loading) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
          <p className="mt-3">Chargement du profil médecin...</p>
        </div>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <h3>Médecin non trouvé</h3>
          <p className="text-secondary">{error || 'Le profil demandé n\'existe pas.'}</p>
          <button onClick={() => navigate('/doctors')} className="btn btn-primary">
            Retour aux médecins
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="doctor-profile-page">
      {/* Header Section */}
      <section className="bg-light py-5">
        <div className="container">
          <div className="row">
            <div className="col-lg-8">
              <div className="d-flex align-items-start">
                <img
                  src="https://via.placeholder.com/150x150/0d6efd/ffffff?text=Dr"
                  alt={`Dr. ${doctor.firstName} ${doctor.lastName}`}
                  className="rounded-circle me-4"
                  width="150"
                  height="150"
                />
                <div>
                  <h1 className="h2 mb-2">Dr. {doctor.firstName} {doctor.lastName}</h1>
                  <p className="h5 text-primary mb-2">{doctor.specialty.name}</p>
                  <p className="text-secondary mb-2">
                    <i className="fas fa-clinic-medical me-2"></i>
                    {doctor.clinicAddress || 'Adresse non spécifiée'}
                  </p>
                  <p className="text-secondary mb-2">
                    <i className="fas fa-map-marker-alt me-2"></i>
                    {doctor.clinicCity || 'Ville non spécifiée'}
                  </p>
                  <div className="d-flex align-items-center mb-3">
                    <div className="me-4">
                      <i className="fas fa-star text-warning"></i>
                      <span className="ms-1 fw-bold">N/A</span>
                      <small className="text-secondary ms-1">(Aucun avis pour le moment)</small>
                    </div>
                    <div>
                      <i className="fas fa-graduation-cap text-secondary me-1"></i>
                      <span>{doctor.yearsOfExperience} ans d'expérience</span>
                    </div>
                  </div>
                  <div className="mb-3">
                    <span className="h4 text-success">{doctor.consultationFee} TND</span>
                    <small className="text-secondary ms-2">par consultation</small>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-4 text-lg-end">
              <button 
                className="btn btn-primary btn-lg mb-3"
                onClick={handleBookAppointment}
              >
                <i className="fas fa-calendar-plus me-2"></i>
                Prendre rendez-vous
              </button>
              <div className="d-flex gap-2 justify-content-lg-end">
                <button className="btn btn-outline-primary">
                  <i className="fas fa-heart"></i>
                </button>
                <button className="btn btn-outline-primary">
                  <i className="fas fa-share"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container py-5">
        <div className="row">
          {/* Main Content */}
          <div className="col-lg-8">
            {/* About Section */}
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="card-title mb-0">À propos</h5>
              </div>
              <div className="card-body">
                <p>{doctor.bio || 'Aucune description disponible pour le moment.'}</p>
                
                {doctor.qualifications && (
                  <div className="mt-3">
                    <h6>Qualifications:</h6>
                    <p>{doctor.qualifications}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Formation */}
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="card-title mb-0">Formation</h5>
              </div>
              <div className="card-body">
                <ul className="list-unstyled">
                  <li className="mb-2">
                    <i className="fas fa-graduation-cap text-primary me-2"></i>
                    Médecine générale - Formation médicale
                  </li>
                  <li className="mb-2">
                    <i className="fas fa-certificate text-primary me-2"></i>
                    Spécialisation en {doctor.specialty.name}
                  </li>
                  <li className="mb-2">
                    <i className="fas fa-id-card text-primary me-2"></i>
                    Licence N° {doctor.licenseNumber}
                  </li>
                </ul>
              </div>
            </div>

            {/* Languages */}
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="card-title mb-0">Langues parlées</h5>
              </div>
              <div className="card-body">
                <div className="d-flex flex-wrap gap-2">
                  <span className="badge bg-primary">Français</span>
                  <span className="badge bg-primary">Arabe</span>
                </div>
              </div>
            </div>

            {/* Reviews */}
            <div className="card">
              <div className="card-header">
                <h5 className="card-title mb-0">Avis des patients</h5>
              </div>
              <div className="card-body">
                <div className="text-center py-4">
                  <i className="fas fa-comments fa-3x text-muted mb-3"></i>
                  <h6>Aucun avis pour le moment</h6>
                  <p className="text-muted">Les avis des patients apparaîtront ici après leurs consultations.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="col-lg-4">
            {/* Contact Info */}
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="card-title mb-0">Informations de contact</h5>
              </div>
              <div className="card-body">
                <div className="mb-3">
                  <i className="fas fa-phone text-primary me-2"></i>
                  {doctor.phoneNumber && !doctor.phoneNumber.includes('@') ? (
                    <a href={`tel:${doctor.phoneNumber}`} className="text-decoration-none">
                      {doctor.phoneNumber}
                    </a>
                  ) : (
                    <span className="text-muted">Numéro de téléphone non disponible</span>
                  )}
                </div>
                <div className="mb-3">
                  <i className="fas fa-envelope text-primary me-2"></i>
                  <a href={`mailto:${doctor.email}`} className="text-decoration-none">
                    {doctor.email}
                  </a>
                </div>
                <div>
                  <i className="fas fa-map-marker-alt text-primary me-2"></i>
                  {doctor.clinicAddress}, {doctor.clinicCity}
                </div>
              </div>
            </div>

            {/* Available Times */}
            <div className="card">
              <div className="card-header">
                <h5 className="card-title mb-0">Créneaux disponibles</h5>
              </div>
              <div className="card-body">
                <div className="d-flex flex-wrap gap-2">
                  <span className="badge bg-light text-dark border">09:00</span>
                  <span className="badge bg-light text-dark border">10:30</span>
                  <span className="badge bg-light text-dark border">14:00</span>
                  <span className="badge bg-light text-dark border">15:30</span>
                  <span className="badge bg-light text-dark border">16:30</span>
                </div>
                <hr />
                <button 
                  className="btn btn-primary w-100"
                  onClick={handleBookAppointment}
                >
                  <i className="fas fa-calendar-plus me-2"></i>
                  Réserver un créneau
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Prendre rendez-vous avec Dr. {doctor.lastName}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowBookingModal(false)}
                ></button>
              </div>
              <form onSubmit={handleSubmitAppointment}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label htmlFor="appointmentDate" className="form-label">Date souhaitée</label>
                    <input
                      type="date"
                      className="form-control"
                      id="appointmentDate"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="appointmentTime" className="form-label">Heure souhaitée</label>
                    <select
                      className="form-select"
                      id="appointmentTime"
                      value={selectedTime}
                      onChange={(e) => setSelectedTime(e.target.value)}
                      required
                    >
                      <option value="">Choisir une heure</option>
                      <option value="09:00">09:00</option>
                      <option value="10:30">10:30</option>
                      <option value="14:00">14:00</option>
                      <option value="15:30">15:30</option>
                      <option value="16:30">16:30</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label htmlFor="appointmentReason" className="form-label">Motif de consultation</label>
                    <textarea
                      className="form-control"
                      id="appointmentReason"
                      rows={3}
                      value={appointmentReason}
                      onChange={(e) => setAppointmentReason(e.target.value)}
                      placeholder="Décrivez brièvement le motif de votre consultation..."
                      required
                    ></textarea>
                  </div>
                  <div className="alert alert-info">
                    <small>
                      <i className="fas fa-info-circle me-2"></i>
                      Le rendez-vous sera confirmé par le cabinet médical dans les 24h.
                    </small>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowBookingModal(false)}
                  >
                    Annuler
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Demander le rendez-vous
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorProfilePage;
