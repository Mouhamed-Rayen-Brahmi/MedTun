import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface Pharmacy {
  id: number;
  name: string;
  address?: string;
  city?: string;
  latitude: number;
  longitude: number;
  phone?: string;
  website?: string;
  openingHours?: string;
}

const PharmaciesPage: React.FC = () => {
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [filteredPharmacies, setFilteredPharmacies] = useState<Pharmacy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [cities, setCities] = useState<string[]>([]);

  const openGoogleMaps = (pharmacy: Pharmacy) => {
    const url = `https://www.google.com/maps?q=${pharmacy.latitude},${pharmacy.longitude}`;
    window.open(url, '_blank');
  };

  useEffect(() => {
    fetchPharmacies();
    fetchCities();
  }, []);

  const fetchPharmacies = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get('http://localhost:8080/api/osm-pharmacies');
      if (response.data.length === 0) {
        await refreshPharmacyData();
        const retryResponse = await axios.get('http://localhost:8080/api/osm-pharmacies');
        setPharmacies(retryResponse.data);
        setFilteredPharmacies(retryResponse.data);
      } else {
        setPharmacies(response.data);
        setFilteredPharmacies(response.data);
      }
    } catch (error) {
      console.error('Error fetching pharmacies:', error);
      setError('Erreur lors du chargement des pharmacies. Veuillez réessayer.');
      setPharmacies([]);
      setFilteredPharmacies([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCities = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/osm-pharmacies/cities');
      setCities(response.data);
    } catch (error) {
      console.error('Error fetching cities:', error);
    }
  };

  const refreshPharmacyData = async () => {
    try {
      await axios.post('http://localhost:8080/api/osm-pharmacies/refresh');
    } catch (error) {
      console.error('Error refreshing pharmacy data:', error);
    }
  };

  useEffect(() => {
    let filtered = pharmacies;

    if (selectedCity) {
      filtered = filtered.filter(pharmacy => 
        pharmacy.city && pharmacy.city.toLowerCase() === selectedCity.toLowerCase()
      );
    }

    if (searchQuery) {
      filtered = filtered.filter(pharmacy => 
        pharmacy.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (pharmacy.address && pharmacy.address.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    setFilteredPharmacies(filtered);
  }, [pharmacies, selectedCity, searchQuery]);

  if (loading) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
          <p className="mt-3">Chargement des pharmacies...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row">
        <div className="col-12">
          <h1 className="mb-4">Pharmacies près de chez vous</h1>
          
          {/* Search and Filters */}
          <div className="row mb-4">
            <div className="col-md-6 mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="Rechercher une pharmacie..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="col-md-6 mb-3">
              <select 
                className="form-select" 
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
              >
                <option value="">Toutes les villes</option>
                {cities.map(city => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div className="alert alert-warning mb-4">
              <i className="fas fa-exclamation-triangle me-2"></i>
              {error}
              <button 
                className="btn btn-sm btn-outline-primary ms-3"
                onClick={fetchPharmacies}
              >
                Réessayer
              </button>
            </div>
          )}

          {/* Results */}
          {filteredPharmacies.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-pills fa-3x text-muted mb-3"></i>
              <h4>Aucune pharmacie trouvée</h4>
              <p className="text-muted">
                Les données des pharmacies seront bientôt disponibles via l'API backend.
              </p>
              <p className="text-muted">
                Essayez de modifier vos critères de recherche ou consultez plus tard.
              </p>
            </div>
          ) : (
            <div className="row">
              {filteredPharmacies.map(pharmacy => (
                <div key={pharmacy.id} className="col-md-6 col-lg-4 mb-4">
                  <div className="card pharmacy-card h-100">
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <h5 className="card-title">{pharmacy.name}</h5>
                      </div>
                      
                      {pharmacy.address && (
                        <p className="secondary-color mb-2">
                          <i className="fas fa-map-marker-alt me-2"></i>
                          {pharmacy.address}
                        </p>
                      )}
                      
                      {pharmacy.city && (
                        <p className="secondary-color mb-2">
                          <i className="fas fa-city me-2"></i>
                          {pharmacy.city}
                        </p>
                      )}
                      
                      
                      <div className="d-flex justify-content-center mt-3">
                        <button 
                          className="btn btn-primary btn-sm"
                          onClick={() => openGoogleMaps(pharmacy)}
                        >
                          <i className="fas fa-map-marker-alt me-1"></i>
                          Voir carte
                        </button>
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

export default PharmaciesPage;
