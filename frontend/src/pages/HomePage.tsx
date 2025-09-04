import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const HomePage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [villes, setVilles] = useState<string[]>([]);
  const [specialties, setSpecialties] = useState<{id: number, name: string, icon: string}[]>([]);

  const defaultSpecialties = [
    { name: "Cardiologie", icon: "fas fa-user-md" },
    { name: "Neurologie", icon: "fas fa-user-md" },
    { name: "Pédiatrie", icon: "fas fa-user-md" },
    { name: "Orthopédie", icon: "fas fa-user-md" },
    { name: "Gynécologie", icon: "fas fa-user-md" },
    { name: "Dermatologie", icon: "fas fa-user-md" },
    { name: "Ophtalmologie", icon: "fas fa-user-md" },
    { name: "Gastro-entérologie", icon: "fas fa-user-md" },
    { name: "Psychiatrie", icon: "fas fa-user-md" },
    { name: "Pneumologie", icon: "fas fa-user-md" },
    { name: "Urologie", icon: "fas fa-user-md" },
    { name: "Endocrinologie", icon: "fas fa-user-md" },
    { name: "Oncologie", icon: "fas fa-user-md" },
    { name: "Radiologie", icon: "fas fa-user-md" },
    { name: "Anesthésie", icon: "fas fa-user-md" },
    { name: "Chirurgie générale", icon: "fas fa-user-md" },
    { name: "Médecine générale", icon: "fas fa-user-md" },
    { name: "ORL", icon: "fas fa-user-md" },
    { name: "Rhumatologie", icon: "fas fa-user-md" },
    { name: "Néphrologie", icon: "fas fa-user-md" }
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const villesResponse = await axios.get('http://localhost:8080/api/villes');
        setVilles(villesResponse.data);

        const specialtiesResponse = await axios.get('http://localhost:8080/api/specialties');
        
        const specialtiesWithIcons = specialtiesResponse.data.map((apiSpecialty: {id: number, name: string}) => {
          const defaultSpec = defaultSpecialties.find(ds => ds.name === apiSpecialty.name);
          return {
            id: apiSpecialty.id,
            name: apiSpecialty.name,
            icon: defaultSpec ? defaultSpec.icon : "fas fa-user-md" 
          };
        });
        
        setSpecialties(specialtiesWithIcons);
      } catch (error) {
        console.error('Error fetching data:', error);
        // Use the first 8 specialties as fallback with their icons
        setSpecialties(defaultSpecialties.slice(0, 8).map((spec, index) => ({ id: index + 1, ...spec })));
      }
    };

    fetchData();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section bg-primary text-white py-5">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <h1 className="display-4 fw-bold mb-4">
                Votre santé entre de bonnes mains
              </h1>
              <p className="lead mb-4">
                Trouvez les meilleurs médecins en Tunisie, prenez rendez-vous en ligne 
                et gérez votre santé avec MedTun - la plateforme médicale de confiance.
              </p>
              <div className="d-flex flex-wrap gap-3">
                {!isAuthenticated && (
                  <Link to="/register" className="btn btn-light btn-lg">
                    <i className="fas fa-user-plus me-2"></i>
                    S'inscrire gratuitement
                  </Link>
                )}
                <Link to="/doctors" className="btn btn-outline-light btn-lg">
                  <i className="fas fa-search me-2"></i>
                  Trouver un médecin
                </Link>
              </div>
            </div>
            <div className="col-lg-6 text-center">
              <img 
                src="/medtun.png" 
                alt="MedTun Platform" 
                className="img-fluid rounded shadow"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className="search-section py-5 bg-light">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="card shadow">
                <div className="card-body p-4">
                  <h3 className="text-center mb-4">Recherche rapide</h3>
                  <div className="row g-3">
                    <div className="col-md-4">
                      <select className="form-select">
                        <option>Choisir une spécialité</option>
                        {specialties.map((specialty) => (
                          <option key={specialty.id} value={specialty.name}>
                            {specialty.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-4">
                      <select className="form-select">
                        <option>Choisir une ville</option>
                        {villes.map((ville) => (
                          <option key={ville} value={ville}>
                            {ville}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-4">
                      <Link to="/doctors" className="btn btn-primary w-100">
                        <i className="fas fa-search me-2"></i>
                        Rechercher
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specialties Section */}
      <section className="specialties-section py-5">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <h2 className="text-center mb-5">Nos spécialités médicales</h2>
              <div className="row">
                {specialties.map((specialty) => (
                  <div key={specialty.id} className="col-md-3 col-sm-6 mb-4">
                    <Link 
                      to={`/doctors?specialty=${encodeURIComponent(specialty.name)}`}
                      className="text-decoration-none"
                    >
                      <div className="card specialty-card text-center h-100">
                        <div className="card-body">
                          <div className="service-icon mx-auto mb-3 text-primary">
                            <i className={specialty.icon} style={{fontSize: '2.5rem'}}></i>
                          </div>
                          <h5 className="card-title">{specialty.name}</h5>
                        </div>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section py-5">
        <div className="container">
          <div className="row justify-content-center text-center">
            <div className="col-lg-8">
              <h2 className="mb-4">Prêt à prendre soin de votre santé ?</h2>
              <p className="lead mb-4">
                Rejoignez des milliers de Tunisiens qui font confiance à MedTun 
                pour leurs besoins de santé.
              </p>
              {!isAuthenticated && (
                <Link to="/register" className="btn btn-primary btn-lg">
                  <i className="fas fa-user-plus me-2"></i>
                  Créer un compte gratuit
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
