import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <footer className="bg-dark text-white mt-5">
      <div className="container py-5">
        <div className="row">
          <div className="col-lg-8 mb-4">
            <h5 className="text-primary mb-3">
              <i className="fas fa-heartbeat me-2"></i>
              MedTun
            </h5>
            <p className="text-light">
              C'est un projet universitaire réalisé par Mohamed Kaddour dans le cadre de le stage de perfectionnement.
            </p>
          </div>
          
          <div className="col-lg-4 mb-4">
            <h6 className="mb-3">Contact</h6>
            <div className="text-light">
              <div>
                <i className="fas fa-map-marker-alt me-2"></i>
                Bizerte, Tunisie
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
