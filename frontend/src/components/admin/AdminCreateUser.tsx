import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface Specialty {
  id: number;
  name: string;
  description: string;
}

interface CreateUserFormData {
  email: string;
  password: string;
  confirmPassword: string;
  role: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  ville: string;
  
  // Patient specific
  dateOfBirth: string;
  nationalId: string;
  address: string;
  bloodType: string;
  
  // Doctor specific
  specialtyId: string;
  licenseNumber: string;
  yearsOfExperience: string;
  consultationFee: string;
  clinicAddress: string;
  clinicCity: string;
}

const AdminCreateUser: React.FC = () => {
  const [formData, setFormData] = useState<CreateUserFormData>({
    email: '',
    password: '',
    confirmPassword: '',
    role: 'PATIENT',
    firstName: '',
    lastName: '',
    phoneNumber: '',
    ville: '',
    dateOfBirth: '',
    nationalId: '',
    address: '',
    bloodType: '',
    specialtyId: '',
    licenseNumber: '',
    yearsOfExperience: '',
    consultationFee: '',
    clinicAddress: '',
    clinicCity: ''
  });

  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [villes, setVilles] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const [specialtiesResponse, villesResponse] = await Promise.all([
        axios.get('http://localhost:8080/api/specialties', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:8080/api/villes', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      
      setSpecialties(specialtiesResponse.data);
      setVilles(villesResponse.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    if (formData.password !== formData.confirmPassword) {
      setMessage({ type: 'error', text: 'Les mots de passe ne correspondent pas' });
      return false;
    }

    if (formData.password.length < 6) {
      setMessage({ type: 'error', text: 'Le mot de passe doit contenir au moins 6 caractères' });
      return false;
    }

    if (formData.role === 'DOCTOR' && !formData.specialtyId) {
      setMessage({ type: 'error', text: 'Veuillez sélectionner une spécialité pour le médecin' });
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const token = localStorage.getItem('token');
      
      const requestData: any = {
        email: formData.email,
        password: formData.password,
        role: formData.role,
        firstName: formData.firstName,
        lastName: formData.lastName,
        phoneNumber: formData.phoneNumber,
        ville: formData.ville
      };

      // Add role-specific fields
      if (formData.role === 'PATIENT') {
        if (formData.dateOfBirth) requestData.dateOfBirth = formData.dateOfBirth;
        if (formData.nationalId) requestData.nationalId = formData.nationalId;
        if (formData.address) requestData.address = formData.address;
        if (formData.bloodType) requestData.bloodType = formData.bloodType;
      } else if (formData.role === 'DOCTOR') {
        requestData.specialtyId = parseInt(formData.specialtyId);
        if (formData.licenseNumber) requestData.licenseNumber = formData.licenseNumber;
        if (formData.yearsOfExperience) requestData.yearsOfExperience = parseInt(formData.yearsOfExperience);
        if (formData.consultationFee) requestData.consultationFee = parseFloat(formData.consultationFee);
        if (formData.clinicAddress) requestData.clinicAddress = formData.clinicAddress;
        if (formData.clinicCity) requestData.clinicCity = formData.clinicCity;
      }

      await axios.post('http://localhost:8080/api/admin/users', requestData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setMessage({ type: 'success', text: 'Utilisateur créé avec succès!' });
      
      // Reset form
      setFormData({
        email: '',
        password: '',
        confirmPassword: '',
        role: 'PATIENT',
        firstName: '',
        lastName: '',
        phoneNumber: '',
        ville: '',
        dateOfBirth: '',
        nationalId: '',
        address: '',
        bloodType: '',
        specialtyId: '',
        licenseNumber: '',
        yearsOfExperience: '',
        consultationFee: '',
        clinicAddress: '',
        clinicCity: ''
      });

    } catch (error: any) {
      console.error('Error creating user:', error);
      setMessage({ 
        type: 'error', 
        text: error.response?.data || 'Erreur lors de la création de l\'utilisateur' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Créer un utilisateur</h2>
      </div>

      {message && (
        <div className={`alert alert-${message.type === 'success' ? 'success' : 'danger'} alert-dismissible fade show`}>
          {message.text}
          <button 
            type="button" 
            className="btn-close" 
            onClick={() => setMessage(null)}
          ></button>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h5 className="card-title mb-0">
            <i className="fas fa-user-plus me-2"></i>
            Nouveau compte utilisateur
          </h5>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            {/* Basic Information */}
            <div className="row">
              <div className="col-md-6 mb-3">
                <label htmlFor="role" className="form-label">Type de compte *</label>
                <select
                  className="form-select"
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                >
                  <option value="PATIENT">Patient</option>
                  <option value="DOCTOR">Médecin</option>
                  <option value="ADMIN">Administrateur</option>
                </select>
              </div>

              <div className="col-md-6 mb-3">
                <label htmlFor="email" className="form-label">Email *</label>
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
                <label htmlFor="firstName" className="form-label">Prénom *</label>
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
                <label htmlFor="lastName" className="form-label">Nom *</label>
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
                <label htmlFor="phoneNumber" className="form-label">Téléphone</label>
                <input
                  type="tel"
                  className="form-control"
                  id="phoneNumber"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  placeholder="+216 XX XXX XXX"
                />
              </div>

              <div className="col-md-6 mb-3">
                <label htmlFor="ville" className="form-label">Ville</label>
                <select
                  className="form-select"
                  id="ville"
                  name="ville"
                  value={formData.ville}
                  onChange={handleChange}
                >
                  <option value="">Sélectionner une ville</option>
                  {villes.map((ville) => (
                    <option key={ville} value={ville}>{ville}</option>
                  ))}
                </select>
              </div>

              <div className="col-md-6 mb-3">
                <label htmlFor="password" className="form-label">Mot de passe *</label>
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
                <label htmlFor="confirmPassword" className="form-label">Confirmer le mot de passe *</label>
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
                      value={formData.dateOfBirth}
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
                      value={formData.nationalId}
                      onChange={handleChange}
                      placeholder="12345678"
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label htmlFor="bloodType" className="form-label">Groupe sanguin</label>
                    <select
                      className="form-select"
                      id="bloodType"
                      name="bloodType"
                      value={formData.bloodType}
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
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Adresse complète"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Doctor Specific Fields */}
            {formData.role === 'DOCTOR' && (
              <>
                <hr className="my-4" />
                <h5 className="mb-3 text-primary">Informations médecin</h5>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label htmlFor="specialtyId" className="form-label">Spécialité *</label>
                    <select
                      className="form-select"
                      id="specialtyId"
                      name="specialtyId"
                      value={formData.specialtyId}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Sélectionner une spécialité</option>
                      {specialties.map(specialty => (
                        <option key={specialty.id} value={specialty.id.toString()}>
                          {specialty.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-6 mb-3">
                    <label htmlFor="licenseNumber" className="form-label">Numéro de licence</label>
                    <input
                      type="text"
                      className="form-control"
                      id="licenseNumber"
                      name="licenseNumber"
                      value={formData.licenseNumber}
                      onChange={handleChange}
                      placeholder="Numéro de licence médicale"
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label htmlFor="yearsOfExperience" className="form-label">Années d'expérience</label>
                    <input
                      type="number"
                      className="form-control"
                      id="yearsOfExperience"
                      name="yearsOfExperience"
                      value={formData.yearsOfExperience}
                      onChange={handleChange}
                      min="0"
                      max="50"
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label htmlFor="consultationFee" className="form-label">Tarif de consultation (TND)</label>
                    <input
                      type="number"
                      className="form-control"
                      id="consultationFee"
                      name="consultationFee"
                      value={formData.consultationFee}
                      onChange={handleChange}
                      step="0.01"
                      min="0"
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label htmlFor="clinicAddress" className="form-label">Adresse du cabinet</label>
                    <input
                      type="text"
                      className="form-control"
                      id="clinicAddress"
                      name="clinicAddress"
                      value={formData.clinicAddress}
                      onChange={handleChange}
                      placeholder="Adresse du cabinet médical"
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label htmlFor="clinicCity" className="form-label">Ville du cabinet</label>
                    <select
                      className="form-select"
                      id="clinicCity"
                      name="clinicCity"
                      value={formData.clinicCity}
                      onChange={handleChange}
                    >
                      <option value="">Sélectionner une ville</option>
                      {villes.map((ville) => (
                        <option key={ville} value={ville}>{ville}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setFormData({
                    email: '',
                    password: '',
                    confirmPassword: '',
                    role: 'PATIENT',
                    firstName: '',
                    lastName: '',
                    phoneNumber: '',
                    ville: '',
                    dateOfBirth: '',
                    nationalId: '',
                    address: '',
                    bloodType: '',
                    specialtyId: '',
                    licenseNumber: '',
                    yearsOfExperience: '',
                    consultationFee: '',
                    clinicAddress: '',
                    clinicCity: ''
                  });
                  setMessage(null);
                }}
              >
                Réinitialiser
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Création en cours...
                  </>
                ) : (
                  <>
                    <i className="fas fa-save me-2"></i>
                    Créer l'utilisateur
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminCreateUser;
