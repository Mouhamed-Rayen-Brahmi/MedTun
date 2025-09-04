import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Header: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleLogout = () => {
    console.log('Logging out...');
    logout();
    navigate('/');
  };

  const handleNavToggle = () => {
    console.log('Navbar toggle clicked! Current state:', isNavOpen);
    setIsNavOpen(!isNavOpen);
    console.log('New state will be:', !isNavOpen);
  };

  const handleDropdownToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    console.log('Dropdown toggle clicked! Current state:', isDropdownOpen);
    setIsDropdownOpen(!isDropdownOpen);
    console.log('New dropdown state will be:', !isDropdownOpen);
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm">
      <div className="container">
        {/* Brand */}
        <Link className="navbar-brand fw-bold text-white" to="/">
          <i className="fas fa-heartbeat me-2"></i>
          MedTun
        </Link>

        {/* Toggler for mobile */}
        <button
          className="navbar-toggler"
          type="button"
          onClick={handleNavToggle}
          aria-expanded={isNavOpen}
        >
          <span className="navbar-toggler-icon"></span>
        </button>


        {/* Links - Always visible for proper navbar functionality */}
        <div className={`navbar-collapse ${isNavOpen ? 'show' : ''}`} style={{ display: 'block !important' }}>
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <Link className="nav-link text-white" to="/" onClick={() => console.log('Home clicked!')}>Accueil</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link text-white" to="/doctors" onClick={() => console.log('Doctors clicked!')}>Médecins</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link text-white" to="/pharmacies" onClick={() => console.log('Pharmacies clicked!')}>Pharmacies</Link>
            </li>
          </ul>

          {/* Right side (auth) */}
          <ul className="navbar-nav">
            {isAuthenticated ? (
              <>
                <li className="nav-item">
                  <Link className="nav-link text-white" to="/appointments">
                    <i className="fas fa-calendar-alt me-1"></i>
                    Rendez-vous
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-white" to="/dashboard">
                    Profile
                  </Link>
                </li>
                {user?.role === 'ADMIN' && (
                  <li className="nav-item">
                    <Link className="nav-link text-white" to="/admin">
                      <i className="fas fa-cog me-1"></i>
                      Administration
                    </Link>
                  </li>
                )}
                <li className="nav-item dropdown">
                  <a
                    className="nav-link dropdown-toggle text-white"
                    href="#"
                    id="navbarDropdown"
                    role="button"
                    data-bs-toggle="dropdown"
                    aria-expanded={isDropdownOpen}
                    onClick={handleDropdownToggle}
                  >
                    <i className="fas fa-user me-1"></i>
                    {user?.firstName} {user?.lastName}
                  </a>
                  <ul className={`dropdown-menu dropdown-menu-end ${isDropdownOpen ? 'show' : ''}`} aria-labelledby="navbarDropdown">
                    <li>
                      <Link 
                        className="dropdown-item" 
                        to="/dashboard"
                        onClick={() => {
                          console.log('Profile clicked!');
                          setIsDropdownOpen(false);
                        }}
                      >
                        <i className="fas fa-user-edit me-2"></i>
                        Mon profil
                      </Link>
                    </li>
                    <li><hr className="dropdown-divider" /></li>
                    <li>
                      <button 
                        className="dropdown-item text-danger" 
                        onClick={() => {
                          console.log('Logout clicked!');
                          setIsDropdownOpen(false);
                          handleLogout();
                        }}
                      >
                        <i className="fas fa-sign-out-alt me-2"></i>
                        Déconnexion
                      </button>
                    </li>
                  </ul>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link className="nav-link text-white" to="/login">Connexion</Link>
                </li>
                <li className="nav-item">
                  <Link className="btn btn-light ms-2 fw-bold" to="/register">
                    S'inscrire
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Header;
