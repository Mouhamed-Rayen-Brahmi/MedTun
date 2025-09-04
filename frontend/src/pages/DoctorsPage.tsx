import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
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

interface Specialty {
  id: number;
  name: string;
  description: string;
}

const DoctorsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [villes, setVilles] = useState<string[]>([]);
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchDoctors();
    fetchSpecialties();
    fetchVilles();
  }, []);

  // Handle URL parameters for initial filtering
  useEffect(() => {
    const specialtyParam = searchParams.get('specialty');
    const cityParam = searchParams.get('city');
    
    if (specialtyParam) {
      setSelectedSpecialty(specialtyParam);
    }
    if (cityParam) {
      setSelectedCity(cityParam);
    }
  }, [searchParams]);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:8080/api/doctors');
      setDoctors(response.data);
      setFilteredDoctors(response.data);
    } catch (error) {
      console.error('Error fetching doctors:', error);
      setDoctors([]);
      setFilteredDoctors([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchSpecialties = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/specialties');
      setSpecialties(response.data);
    } catch (error) {
      console.error('Error fetching specialties:', error);
      setSpecialties([]);
    }
  };

  const fetchVilles = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/villes');
      setVilles(response.data);
    } catch (error) {
      console.error('Error fetching villes:', error);
      setVilles([]);
    }
  };

  useEffect(() => {
    let filtered = doctors;

    if (selectedSpecialty) {
      filtered = filtered.filter(doctor => doctor.specialty.name === selectedSpecialty);
    }

    if (selectedCity) {
      filtered = filtered.filter(doctor => doctor.clinicCity === selectedCity);
    }

    if (searchQuery) {
      filtered = filtered.filter(doctor => 
        doctor.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doctor.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doctor.specialty.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doctor.clinicAddress.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredDoctors(filtered);
  }, [doctors, selectedSpecialty, selectedCity, searchQuery]);

  if (loading) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
          <p className="mt-3">Chargement des médecins...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row">
        <div className="col-12">
          <h1 className="mb-4">Trouvez votre médecin</h1>
          
          {/* Search and Filters */}
          <div className="row mb-4">
            <div className="col-md-4 mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="Rechercher un médecin..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="col-md-4 mb-3">
              <select 
                className="form-select" 
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
              >
                <option value="">Toutes les spécialités</option>
                {specialties.map(specialty => (
                  <option key={specialty.id} value={specialty.name}>{specialty.name}</option>
                ))}
              </select>
            </div>
            <div className="col-md-4 mb-3">
              <select 
                className="form-select" 
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
              >
                <option value="">Toutes les villes</option>
                {villes.map((ville: string) => (
                  <option key={ville} value={ville}>{ville}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Results */}
          {filteredDoctors.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-user-md fa-3x secondary-color mb-3"></i>
              <h4>Aucun médecin trouvé</h4>
              <p className="secondary-color">
                Les données des médecins seront bientôt disponibles via l'API backend.
              </p>
              <p className="secondary-color">
                Essayez de modifier vos critères de recherche ou consultez plus tard.
              </p>
            </div>
          ) : (
            <div className="row">
              {filteredDoctors.map(doctor => (
                <div key={doctor.id} className="col-md-6 col-lg-4 mb-4">
                  <div className="card doctor-card h-100">
                    <div className="card-body">
                      <div className="d-flex align-items-center mb-3">
                        <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center me-3" style={{width: '50px', height: '50px'}}>
                          <i className="fas fa-user-md text-white"></i>
                        </div>
                        <div>
                          <h5 className="card-title mb-0">Dr. {doctor.firstName} {doctor.lastName}</h5>
                          <span className="badge bg-primary">{doctor.specialty.name}</span>
                        </div>
                      </div>
                      
                      <p className="secondary-color mb-2">
                        <i className="fas fa-clinic-medical me-2"></i>
                        {doctor.clinicAddress || 'Adresse non spécifiée'}
                      </p>
                      
                      <p className="secondary-color mb-2">
                        <i className="fas fa-map-marker-alt me-2"></i>
                        {doctor.clinicCity || 'Ville non spécifiée'}
                      </p>
                      
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <div>
                          <i className="fas fa-stethoscope secondary-color me-1"></i>
                          <span className="secondary-color">{doctor.yearsOfExperience} ans d'expérience</span>
                        </div>
                        <span className="secondary-color">
                          {doctor.availableForAppointments ? 
                            <span className="badge bg-success">Disponible</span> : 
                            <span className="badge bg-secondary">Non disponible</span>
                          }
                        </span>
                      </div>
                      
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="h6 text-primary mb-0">{doctor.consultationFee} TND</span>
                        <Link 
                          to={`/doctors/${doctor.id}`}
                          className="btn btn-primary btn-sm"
                        >
                          Voir le profil
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorsPage;
