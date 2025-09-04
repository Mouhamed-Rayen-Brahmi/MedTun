import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';

interface RegisterFormData {
  // User base fields
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  ville?: string;
  role: 'PATIENT' | 'DOCTOR';
  
  // Patient specific fields
  dateOfBirth?: string;
  nationalId?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  medicalHistory?: string;
  bloodType?: string;
  
  // Doctor specific fields
  specialtyId?: string;
  licenseNumber?: string;
  qualifications?: string;
  bio?: string;
  consultationFee?: number;
  yearsOfExperience?: number;
  clinicAddress?: string;
  clinicCity?: string;
  clinicPostalCode?: string;
  hospital?: string;
}

const RegisterPage: React.FC = () => {
  const [formData, setFormData] = useState<RegisterFormData>({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
    role: 'PATIENT'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [villes, setVilles] = useState<string[]>([]);
  const [specialties, setSpecialties] = useState<{id: number, name: string}[]>([]);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const bloodTypes = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

  // Fetch villes and specialties on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch villes
        const villesResponse = await axios.get('http://localhost:8080/api/villes');
        setVilles(villesResponse.data);

        // Fetch specialties
        const specialtiesResponse = await axios.get('http://localhost:8080/api/specialties');
        setSpecialties(specialtiesResponse.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'specialtyId' || name === 'consultationFee' || name === 'yearsOfExperience' 
        ? (value ? Number(value) : undefined) 
        : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      setLoading(false);
      return;
    }

    // Phone number validation
    if (formData.phoneNumber.includes('@')) {
      setError('Le numéro de téléphone ne peut pas être une adresse email');
      setLoading(false);
      return;
    }

    if (formData.phoneNumber && !/^(\+216|216|0)?[2-9][0-9]{7}$/.test(formData.phoneNumber.replace(/\s/g, ''))) {
      setError('Veuillez entrer un numéro de téléphone tunisien valide (ex: +216 XX XXX XXX)');
      setLoading(false);
      return;
    }

    if (formData.role === 'DOCTOR' && !formData.specialtyId) {
      setError('Veuillez sélectionner une spécialité');
      setLoading(false);
      return;
    }

    if (formData.role === 'DOCTOR' && !formData.licenseNumber) {
      setError('Le numéro de licence est obligatoire pour les médecins');
      setLoading(false);
      return;
    }

    try {
      const registerData = {
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
        phoneNumber: formData.phoneNumber,
        ville: formData.ville,
        role: formData.role,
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
          specialtyId: formData.specialtyId ? parseInt(formData.specialtyId) : undefined,
          licenseNumber: formData.licenseNumber,
          qualifications: formData.qualifications,
          bio: formData.bio,
          consultationFee: formData.consultationFee,
          yearsOfExperience: formData.yearsOfExperience || 0,
          clinicAddress: formData.clinicAddress,
          clinicCity: formData.clinicCity,
          clinicPostalCode: formData.clinicPostalCode,
          hospital: formData.hospital
        })
      };

      console.log('Sending registration data:', registerData);
      await register(registerData);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page bg-light py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8 col-md-10">
            <div className="card shadow">
              <div className="card-body p-5">
                <div className="text-center mb-4">
                  <h1 className="h3 text-primary fw-bold">
                    <i className="fas fa-heartbeat me-2"></i>
                    MedTun
                  </h1>
                  <h2 className="h4 mb-3">Créer un compte</h2>
                  <p className="text-secondary">
                    Rejoignez notre plateforme médicale
                  </p>
                </div>

                {error && (
                  <div className="alert alert-danger" role="alert">
                    <i className="fas fa-exclamation-triangle me-2"></i>
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  {/* Account Type */}
                  <div className="mb-4">
                    <label className="form-label fw-bold">Type de compte</label>
                    <div className="row">
                      <div className="col-md-6">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="role"
                            id="patient"
                            value="PATIENT"
                            checked={formData.role === 'PATIENT'}
                            onChange={handleChange}
                          />
                          <label className="form-check-label" htmlFor="patient">
                            <i className="fas fa-user me-2"></i>
                            Patient
                          </label>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="role"
                            id="doctor"
                            value="DOCTOR"
                            checked={formData.role === 'DOCTOR'}
                            onChange={handleChange}
                          />
                          <label className="form-check-label" htmlFor="doctor">
                            <i className="fas fa-user-md me-2"></i>
                            Médecin
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Basic Information */}
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label htmlFor="firstName" className="form-label">Prénom</label>
                      <input
                        type="text"
                        className="form-control"
                        id="firstName"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <label htmlFor="lastName" className="form-label">Nom</label>
                      <input
                        type="text"
                        className="form-control"
                        id="lastName"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <label htmlFor="email" className="form-label">Email</label>
                      <input
                        type="email"
                        className="form-control"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <label htmlFor="phoneNumber" className="form-label">Téléphone</label>
                      <input
                        type="tel"
                        className={`form-control ${formData.phoneNumber.includes('@') ? 'is-invalid' : ''}`}
                        id="phoneNumber"
                        name="phoneNumber"
                        value={formData.phoneNumber}
                        onChange={handleChange}
                        placeholder="+216 XX XXX XXX"
                        required
                      />
                      {formData.phoneNumber.includes('@') && (
                        <div className="invalid-feedback">
                          Veuillez entrer un numéro de téléphone, pas une adresse email
                        </div>
                      )}
                    </div>

                    <div className="col-md-6 mb-3">
                      <label htmlFor="ville" className="form-label">Ville</label>
                      <select
                        className="form-select"
                        id="ville"
                        name="ville"
                        value={formData.ville || ''}
                        onChange={handleChange}
                      >
                        <option value="">Sélectionner une ville</option>
                        {villes.map((ville: string) => (
                          <option key={ville} value={ville}>{ville}</option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6 mb-3">
                      <label htmlFor="password" className="form-label">Mot de passe</label>
                      <input
                        type="password"
                        className="form-control"
                        id="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <label htmlFor="confirmPassword" className="form-label">Confirmer le mot de passe</label>
                      <input
                        type="password"
                        className="form-control"
                        id="confirmPassword"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  {/* Patient Specific Fields */}
                  {formData.role === 'PATIENT' && (
                    <>
                      <hr className="my-4" />
                      <h5 className="mb-3 text-primary">Informations patient</h5>
                      <div className="row">
                        <div className="col-md-6 mb-3">
                          <label htmlFor="dateOfBirth" className="form-label">Date de naissance</label>
                          <input
                            type="date"
                            className="form-control"
                            id="dateOfBirth"
                            name="dateOfBirth"
                            value={formData.dateOfBirth || ''}
                            onChange={handleChange}
                          />
                        </div>

                        <div className="col-md-6 mb-3">
                          <label htmlFor="nationalId" className="form-label">Numéro CIN</label>
                          <input
                            type="text"
                            className="form-control"
                            id="nationalId"
                            name="nationalId"
                            value={formData.nationalId || ''}
                            onChange={handleChange}
                            placeholder="12345678"
                          />
                        </div>

                        <div className="col-md-6 mb-3">
                          <label htmlFor="postalCode" className="form-label">Code postal</label>
                          <input
                            type="text"
                            className="form-control"
                            id="postalCode"
                            name="postalCode"
                            value={formData.postalCode || ''}
                            onChange={handleChange}
                            placeholder="1000"
                          />
                        </div>

                        <div className="col-md-6 mb-3">
                          <label htmlFor="bloodType" className="form-label">Groupe sanguin</label>
                          <select
                            className="form-select"
                            id="bloodType"
                            name="bloodType"
                            value={formData.bloodType || ''}
                            onChange={handleChange}
                          >
                            <option value="">Sélectionner un groupe sanguin</option>
                            {bloodTypes.map(type => (
                              <option key={type} value={type}>{type}</option>
                            ))}
                          </select>
                        </div>

                        <div className="col-12 mb-3">
                          <label htmlFor="address" className="form-label">Adresse</label>
                          <input
                            type="text"
                            className="form-control"
                            id="address"
                            name="address"
                            value={formData.address || ''}
                            onChange={handleChange}
                            placeholder="Votre adresse complète"
                          />
                        </div>

                        <div className="col-12 mb-3">
                          <label htmlFor="medicalHistory" className="form-label">Antécédents médicaux (optionnel)</label>
                          <textarea
                            className="form-control"
                            id="medicalHistory"
                            name="medicalHistory"
                            rows={3}
                            value={formData.medicalHistory || ''}
                            onChange={handleChange}
                            placeholder="Décrivez vos antécédents médicaux importants..."
                          ></textarea>
                        </div>
                      </div>
                    </>
                  )}

                  {/* Doctor Specific Fields */}
                  {formData.role === 'DOCTOR' && (
                    <>
                      <hr className="my-4" />
                      <h5 className="mb-3 text-primary">Informations professionnelles</h5>
                      <div className="row">
                        <div className="col-md-6 mb-3">
                          <label htmlFor="specialtyId" className="form-label">Spécialité *</label>
                          <select
                            className="form-select"
                            id="specialtyId"
                            name="specialtyId"
                            value={formData.specialtyId || ''}
                            onChange={handleChange}
                            required
                          >
                            <option value="">Sélectionner une spécialité</option>
                            {specialties.map(specialty => (
                              <option key={specialty.id} value={specialty.id}>
                                {specialty.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="col-md-6 mb-3">
                          <label htmlFor="licenseNumber" className="form-label">Numéro de licence *</label>
                          <input
                            type="text"
                            className="form-control"
                            id="licenseNumber"
                            name="licenseNumber"
                            value={formData.licenseNumber || ''}
                            onChange={handleChange}
                            placeholder="Numéro de licence professionnelle"
                            required
                          />
                        </div>

                        <div className="col-md-6 mb-3">
                          <label htmlFor="yearsOfExperience" className="form-label">Années d'expérience</label>
                          <input
                            type="number"
                            className="form-control"
                            id="yearsOfExperience"
                            name="yearsOfExperience"
                            value={formData.yearsOfExperience || ''}
                            onChange={handleChange}
                            min="0"
                            max="50"
                          />
                        </div>

                        <div className="col-md-6 mb-3">
                          <label htmlFor="consultationFee" className="form-label">Tarif consultation (TND)</label>
                          <input
                            type="number"
                            className="form-control"
                            id="consultationFee"
                            name="consultationFee"
                            value={formData.consultationFee || ''}
                            onChange={handleChange}
                            min="0"
                            step="5"
                            placeholder="50"
                          />
                        </div>

                        <div className="col-md-6 mb-3">
                          <label htmlFor="clinicCity" className="form-label">Ville de la clinique</label>
                          <select
                            className="form-select"
                            id="clinicCity"
                            name="clinicCity"
                            value={formData.clinicCity || ''}
                            onChange={handleChange}
                          >
                            <option value="">Sélectionner une ville</option>
                            {villes.map((ville: string) => (
                              <option key={ville} value={ville}>{ville}</option>
                            ))}
                          </select>
                        </div>

                        <div className="col-md-6 mb-3">
                          <label htmlFor="hospital" className="form-label">Hôpital</label>
                          <input
                            type="text"
                            className="form-control"
                            id="hospital"
                            name="hospital"
                            value={formData.hospital || ''}
                            onChange={handleChange}
                            placeholder="Nom de l'hôpital où vous exercez"
                          />
                        </div>

                        <div className="col-md-6 mb-3">
                          <label htmlFor="clinicPostalCode" className="form-label">Code postal de la clinique</label>
                          <input
                            type="text"
                            className="form-control"
                            id="clinicPostalCode"
                            name="clinicPostalCode"
                            value={formData.clinicPostalCode || ''}
                            onChange={handleChange}
                            placeholder="1000"
                          />
                        </div>

                        <div className="col-12 mb-3">
                          <label htmlFor="clinicAddress" className="form-label">Adresse de la clinique</label>
                          <input
                            type="text"
                            className="form-control"
                            id="clinicAddress"
                            name="clinicAddress"
                            value={formData.clinicAddress || ''}
                            onChange={handleChange}
                            placeholder="Adresse complète de votre cabinet/clinique"
                          />
                        </div>

                        <div className="col-12 mb-3">
                          <label htmlFor="qualifications" className="form-label">Qualifications</label>
                          <textarea
                            className="form-control"
                            id="qualifications"
                            name="qualifications"
                            rows={3}
                            value={formData.qualifications || ''}
                            onChange={handleChange}
                            placeholder="Listez vos diplômes et certifications..."
                          ></textarea>
                        </div>

                        <div className="col-12 mb-3">
                          <label htmlFor="bio" className="form-label">Biographie professionnelle</label>
                          <textarea
                            className="form-control"
                            id="bio"
                            name="bio"
                            rows={4}
                            value={formData.bio || ''}
                            onChange={handleChange}
                            placeholder="Décrivez votre parcours, vos spécialisations, votre approche médicale..."
                          ></textarea>
                        </div>
                      </div>
                    </>
                  )}

                  <div className="d-grid mt-4">
                    <button
                      type="submit"
                      className="btn btn-primary btn-lg"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          Création en cours...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-user-plus me-2"></i>
                          Créer mon compte
                        </>
                      )}
                    </button>
                  </div>
                </form>

                <hr className="my-4" />

                <div className="text-center">
                  <p className="text-secondary">
                    Déjà un compte ?{' '}
                    <Link to="/login" className="text-primary text-decoration-none fw-bold">
                      Se connecter
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
