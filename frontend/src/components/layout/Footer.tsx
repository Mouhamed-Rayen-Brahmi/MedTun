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
              C'est un projet universitaire réalisé par Mouhamed Rayen Brahmi dans le cadre de le stage de perfectionnement.
            </p>
          </div>
          
          <div className="col-lg-4 mb-4">
            <h6 className="mb-3">Contact</h6>
            <div className="text-light">
              <div className="mb-2">
                <i className="fas fa-map-marker-alt me-2"></i>
                Bizerte, Tunisie
              </div>
              <div className="mb-2">
                <i className="fab fa-linkedin me-2"></i>
                <a href="https://www.linkedin.com/in/mouhamed-rayen-brahmi/" className="text-light">
                  Linkedin
                </a>
              </div>
              <div>
                <i className="fas fa-envelope me-2"></i>
                <a href="mailto:brahmi.mouhamedrayen@hotmail.com" className="text-light">
                  brahmi.mouhamedrayen@hotmail.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
