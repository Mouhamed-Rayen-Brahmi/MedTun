import React from 'react';

const AboutPage: React.FC = () => {
  return (
    <div className="about-page">
      {/* Hero Section */}
      <section className="bg-primary text-white py-5">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <h1 className="display-4 fw-bold mb-4">À propos de MedTun</h1>
              <p className="lead">
                Votre plateforme médicale de confiance en Tunisie, 
                facilitant l'accès aux soins de santé pour tous.
              </p>
            </div>
            <div className="col-lg-6 text-center">
              <i className="fas fa-heartbeat" style={{ fontSize: '8rem', opacity: 0.3 }}></i>
            </div>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-5">
        <div className="container">
          <div className="row">
            <div className="col-lg-8 mx-auto text-center">
              <h2 className="mb-4">Notre Mission</h2>
              <p className="lead text-secondary">
                MedTun a été créé pour révolutionner l'accès aux soins de santé en Tunisie. 
                Notre mission est de connecter les patients avec les meilleurs professionnels 
                de la santé, de simplifier la prise de rendez-vous et d'améliorer la qualité 
                des soins médicaux dans tout le pays.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-5 bg-light">
        <div className="container">
          <h2 className="text-center mb-5">Nos Valeurs</h2>
          <div className="row">
            <div className="col-md-4 mb-4">
              <div className="text-center">
                <div className="bg-primary text-white rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center" style={{ width: '80px', height: '80px' }}>
                  <i className="fas fa-heart fa-2x"></i>
                </div>
                <h4>Compassion</h4>
                <p className="text-secondary">
                  Nous plaçons l'humain au centre de notre démarche avec empathie et bienveillance.
                </p>
              </div>
            </div>
            <div className="col-md-4 mb-4">
              <div className="text-center">
                <div className="bg-success text-white rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center" style={{ width: '80px', height: '80px' }}>
                  <i className="fas fa-shield-alt fa-2x"></i>
                </div>
                <h4>Confiance</h4>
                <p className="text-secondary">
                  Nous garantissons la sécurité et la confidentialité de vos données médicales.
                </p>
              </div>
            </div>
            <div className="col-md-4 mb-4">
              <div className="text-center">
                <div className="bg-info text-white rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center" style={{ width: '80px', height: '80px' }}>
                  <i className="fas fa-lightbulb fa-2x"></i>
                </div>
                <h4>Innovation</h4>
                <p className="text-secondary">
                  Nous développons des solutions technologiques pour améliorer l'accès aux soins.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-5">
        <div className="container">
          <h2 className="text-center mb-5">Notre Équipe</h2>
          <div className="row">
            <div className="col-lg-4 mb-4">
              <div className="card text-center">
                <div className="card-body">
                  <img src="https://via.placeholder.com/150x150" alt="CEO" className="rounded-circle mb-3" />
                  <h5>Dr. Ahmed Bennour</h5>
                  <p className="text-secondary">Fondateur & CEO</p>
                  <p className="small">
                    Médecin et entrepreneur passionné par l'innovation en santé digitale.
                  </p>
                </div>
              </div>
            </div>
            <div className="col-lg-4 mb-4">
              <div className="card text-center">
                <div className="card-body">
                  <img src="https://via.placeholder.com/150x150" alt="CTO" className="rounded-circle mb-3" />
                  <h5>Ines Khalifa</h5>
                  <p className="text-secondary">Directrice Technique</p>
                  <p className="small">
                    Experte en développement d'applications médicales et sécurité des données.
                  </p>
                </div>
              </div>
            </div>
            <div className="col-lg-4 mb-4">
              <div className="card text-center">
                <div className="card-body">
                  <img src="https://via.placeholder.com/150x150" alt="CMO" className="rounded-circle mb-3" />
                  <h5>Karim Essid</h5>
                  <p className="text-secondary">Directeur Médical</p>
                  <p className="small">
                    Cardiologue avec 20 ans d'expérience, conseiller médical de l'équipe.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
