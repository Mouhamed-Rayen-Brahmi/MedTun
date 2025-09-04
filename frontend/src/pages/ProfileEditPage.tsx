import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

interface Specialty {
  id: number;
  name: string;
  description: string;
}

interface ProfileFormData {
  // User base fields
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  role: 'PATIENT' | 'DOCTOR' | 'ADMIN';
  
  // Patient specific fields
  dateOfBirth: string;
  nationalId: string;
  address: string;
  city: string;
  postalCode: string;
  medicalHistory: string;
  bloodType: string;
  
  // Doctor specific fields
  specialtyId: string;
  licenseNumber: string;
  qualifications: string;
  bio: string;
  consultationFee: string;
  yearsOfExperience: string;
  clinicAddress: string;
  clinicCity: string;
  clinicPostalCode: string;
}

const ProfileEditPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [formData, setFormData] = useState<ProfileFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    role: 'PATIENT',
    dateOfBirth: '',
    nationalId: '',
    address: '',
    city: '',
    postalCode: '',
    medicalHistory: '',
    bloodType: '',
    specialtyId: '',
    licenseNumber: '',
    qualifications: '',
    bio: '',
    consultationFee: '',
    yearsOfExperience: '',
    clinicAddress: '',
    clinicCity: '',
    clinicPostalCode: ''
  });

  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const tunisianCities = [
    'Tunis', 'Sfax', 'Sousse', 'Kairouan', 'Bizerte', 'Gabès', 'Ariana',
    'Gafsa', 'Monastir', 'Ben Arous', 'Kasserine', 'Médenine', 'Nabeul',
    'Tataouine', 'Béja', 'Jendouba', 'Mahdia', 'Siliana', 'Manouba',
    'Le Kef', 'Tozeur', 'Zaghouan', 'Kebili', 'Sidi Bouzid'
  ];

  const fetchSpecialties = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/specialties');
      setSpecialties(response.data);
    } catch (error) {
      console.error('Error fetching specialties:', error);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    // Fetch specialties for doctor role
    fetchSpecialties();

    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phoneNumber: user.phoneNumber || '',
        role: user.role || 'PATIENT',
        dateOfBirth: user.dateOfBirth || '',
        nationalId: user.nationalId || '',
        address: user.address || '',
        city: user.city || '',
        postalCode: user.postalCode || '',
        medicalHistory: user.medicalHistory || '',
        bloodType: user.bloodType || '',
        specialtyId: user.specialtyId ? user.specialtyId.toString() : '',
        licenseNumber: user.licenseNumber || '',
        qualifications: user.qualifications || '',
        bio: user.bio || '',
        consultationFee: user.consultationFee ? user.consultationFee.toString() : '',
        yearsOfExperience: user.yearsOfExperience ? user.yearsOfExperience.toString() : '',
        clinicAddress: user.clinicAddress || '',
        clinicCity: user.clinicCity || '',
        clinicPostalCode: user.clinicPostalCode || ''
      });
    }
  }, [user, isAuthenticated, navigate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      // Prepare the data for the API call
      const updateData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phoneNumber: formData.phoneNumber,
        ...(formData.role === 'PATIENT' && {
          dateOfBirth: formData.dateOfBirth,
          nationalId: formData.nationalId,
          address: formData.address,
          city: formData.city,
          postalCode: formData.postalCode,
          medicalHistory: formData.medicalHistory,
          bloodType: formData.bloodType
        }),
        ...(formData.role === 'DOCTOR' && {
          specialtyId: formData.specialtyId ? parseInt(formData.specialtyId) : null,
          licenseNumber: formData.licenseNumber,
          qualifications: formData.qualifications,
          bio: formData.bio,
          consultationFee: formData.consultationFee ? parseFloat(formData.consultationFee) : null,
          yearsOfExperience: formData.yearsOfExperience ? parseInt(formData.yearsOfExperience) : null,
          clinicAddress: formData.clinicAddress,
          clinicCity: formData.clinicCity,
          clinicPostalCode: formData.clinicPostalCode
        })
      };

      const response = await axios.put('http://localhost:8080/api/auth/profile', updateData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      alert('Profil mis à jour avec succès!');
      navigate('/dashboard');
    } catch (error) {
      console.error('Error updating profile:', error);
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          alert('Session expirée. Veuillez vous reconnecter.');
          navigate('/login');
        } else {
          alert(`Erreur lors de la mise à jour du profil: ${error.response?.data?.message || error.message}`);
        }
      } else {
        alert('Erreur lors de la mise à jour du profil');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="profile-edit-page">
      {/* Header */}
      <section className="bg-light py-4">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-8">
              <h1 className="h3 mb-1">Modifier mon profil</h1>
              <p className="text-secondary mb-0">
                Mettez à jour vos informations personnelles
              </p>
            </div>
            <div className="col-lg-4 text-lg-end">
              <button 
                type="button" 
                className="btn btn-outline-secondary"
                onClick={() => navigate('/dashboard')}
              >
                <i className="fas fa-arrow-left me-2"></i>
                Retour au profil
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-10">
            <form onSubmit={handleSubmit}>
              {/* Basic Information */}
              <div className="card mb-4">
                <div className="card-header">
                  <h5 className="card-title mb-0">
                    <i className="fas fa-user me-2"></i>
                    Informations de base
                  </h5>
                </div>
                <div className="card-body">
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label htmlFor="firstName" className="form-label">
                        Prénom <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="firstName"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="lastName" className="form-label">
                        Nom <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="lastName"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="email" className="form-label">
                        Email <span className="text-danger">*</span>
                      </label>
                      <input
                        type="email"
                        className="form-control"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="phoneNumber" className="form-label">
                        Téléphone <span className="text-danger">*</span>
                      </label>
                      <input
                        type="tel"
                        className="form-control"
                        id="phoneNumber"
                        name="phoneNumber"
                        value={formData.phoneNumber}
                        onChange={handleInputChange}
                        placeholder="+216 XX XXX XXX"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Patient Information */}
              {formData.role === 'PATIENT' && (
                <div className="card mb-4">
                  <div className="card-header">
                    <h5 className="card-title mb-0">
                      <i className="fas fa-id-card me-2"></i>
                      Informations patient
                    </h5>
                  </div>
                  <div className="card-body">
                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label htmlFor="dateOfBirth" className="form-label">
                          Date de naissance <span className="text-danger">*</span>
                        </label>
                        <input
                          type="date"
                          className="form-control"
                          id="dateOfBirth"
                          name="dateOfBirth"
                          value={formData.dateOfBirth}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div className="col-md-6 mb-3">
                        <label htmlFor="nationalId" className="form-label">
                          Numéro CIN <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="nationalId"
                          name="nationalId"
                          value={formData.nationalId}
                          onChange={handleInputChange}
                          placeholder="12345678"
                          required
                        />
                      </div>
                      <div className="col-md-12 mb-3">
                        <label htmlFor="address" className="form-label">
                          Adresse <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="address"
                          name="address"
                          value={formData.address}
                          onChange={handleInputChange}
                          placeholder="Rue, avenue, etc."
                          required
                        />
                      </div>
                      <div className="col-md-6 mb-3">
                        <label htmlFor="city" className="form-label">
                          Ville <span className="text-danger">*</span>
                        </label>
                        <select
                          className="form-select"
                          id="city"
                          name="city"
                          value={formData.city}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Sélectionnez une ville</option>
                          {tunisianCities.map(city => (
                            <option key={city} value={city}>{city}</option>
                          ))}
                        </select>
                      </div>
                      <div className="col-md-6 mb-3">
                        <label htmlFor="postalCode" className="form-label">
                          Code postal <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="postalCode"
                          name="postalCode"
                          value={formData.postalCode}
                          onChange={handleInputChange}
                          placeholder="1000"
                          required
                        />
                      </div>
                      <div className="col-md-6 mb-3">
                        <label htmlFor="bloodType" className="form-label">
                          Groupe sanguin
                        </label>
                        <select
                          className="form-select"
                          id="bloodType"
                          name="bloodType"
                          value={formData.bloodType}
                          onChange={handleInputChange}
                        >
                          <option value="">Sélectionnez votre groupe sanguin</option>
                          {bloodTypes.map(type => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                      </div>
                      <div className="col-md-12 mb-3">
                        <label htmlFor="medicalHistory" className="form-label">
                          Antécédents médicaux
                        </label>
                        <textarea
                          className="form-control"
                          id="medicalHistory"
                          name="medicalHistory"
                          value={formData.medicalHistory}
                          onChange={handleInputChange}
                          rows={4}
                          placeholder="Décrivez vos antécédents médicaux, allergies, maladies chroniques, etc."
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Doctor Information */}
              {formData.role === 'DOCTOR' && (
                <div className="card mb-4">
                  <div className="card-header">
                    <h5 className="card-title mb-0">
                      <i className="fas fa-stethoscope me-2"></i>
                      Informations médicales
                    </h5>
                  </div>
                  <div className="card-body">
                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label htmlFor="specialtyId" className="form-label">
                          Spécialité <span className="text-danger">*</span>
                        </label>
                        <select
                          className="form-select"
                          id="specialtyId"
                          name="specialtyId"
                          value={formData.specialtyId}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Sélectionnez une spécialité</option>
                          <option value="1">Cardiologie</option>
                          <option value="2">Dermatologie</option>
                          <option value="3">Neurologie</option>
                          <option value="4">Pédiatrie</option>
                          <option value="5">Gynécologie</option>
                          <option value="6">Orthopédie</option>
                          <option value="7">Ophtalmologie</option>
                          <option value="8">ORL</option>
                          <option value="9">Psychiatrie</option>
                          <option value="10">Médecine générale</option>
                        </select>
                      </div>
                      <div className="col-md-6 mb-3">
                        <label htmlFor="licenseNumber" className="form-label">
                          Numéro de licence <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="licenseNumber"
                          name="licenseNumber"
                          value={formData.licenseNumber}
                          onChange={handleInputChange}
                          placeholder="LIC123456"
                          required
                        />
                      </div>
                      <div className="col-md-6 mb-3">
                        <label htmlFor="consultationFee" className="form-label">
                          Tarif consultation (TND) <span className="text-danger">*</span>
                        </label>
                        <input
                          type="number"
                          className="form-control"
                          id="consultationFee"
                          name="consultationFee"
                          value={formData.consultationFee}
                          onChange={handleInputChange}
                          min="0"
                          step="0.01"
                          placeholder="50.00"
                          required
                        />
                      </div>
                      <div className="col-md-6 mb-3">
                        <label htmlFor="yearsOfExperience" className="form-label">
                          Années d'expérience <span className="text-danger">*</span>
                        </label>
                        <input
                          type="number"
                          className="form-control"
                          id="yearsOfExperience"
                          name="yearsOfExperience"
                          value={formData.yearsOfExperience}
                          onChange={handleInputChange}
                          min="0"
                          placeholder="5"
                          required
                        />
                      </div>
                      <div className="col-md-12 mb-3">
                        <label htmlFor="qualifications" className="form-label">
                          Qualifications <span className="text-danger">*</span>
                        </label>
                        <textarea
                          className="form-control"
                          id="qualifications"
                          name="qualifications"
                          value={formData.qualifications}
                          onChange={handleInputChange}
                          rows={3}
                          placeholder="Diplômes, certifications, formations..."
                          required
                        />
                      </div>
                      <div className="col-md-12 mb-3">
                        <label htmlFor="bio" className="form-label">
                          Biographie
                        </label>
                        <textarea
                          className="form-control"
                          id="bio"
                          name="bio"
                          value={formData.bio}
                          onChange={handleInputChange}
                          rows={4}
                          placeholder="Présentez-vous à vos patients..."
                        />
                      </div>
                    </div>

                    <h6 className="mt-4 mb-3">Informations cabinet</h6>
                    <div className="row">
                      <div className="col-md-12 mb-3">
                        <label htmlFor="clinicAddress" className="form-label">
                          Adresse du cabinet
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="clinicAddress"
                          name="clinicAddress"
                          value={formData.clinicAddress}
                          onChange={handleInputChange}
                          placeholder="Adresse du cabinet médical"
                        />
                      </div>
                      <div className="col-md-6 mb-3">
                        <label htmlFor="clinicCity" className="form-label">
                          Ville du cabinet
                        </label>
                        <select
                          className="form-select"
                          id="clinicCity"
                          name="clinicCity"
                          value={formData.clinicCity}
                          onChange={handleInputChange}
                        >
                          <option value="">Sélectionnez une ville</option>
                          {tunisianCities.map(city => (
                            <option key={city} value={city}>{city}</option>
                          ))}
                        </select>
                      </div>
                      <div className="col-md-6 mb-3">
                        <label htmlFor="clinicPostalCode" className="form-label">
                          Code postal du cabinet
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="clinicPostalCode"
                          name="clinicPostalCode"
                          value={formData.clinicPostalCode}
                          onChange={handleInputChange}
                          placeholder="1000"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <div className="text-center">
                <button
                  type="submit"
                  className="btn btn-primary btn-lg px-5"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Mise à jour en cours...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-save me-2"></i>
                      Sauvegarder les modifications
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileEditPage;
