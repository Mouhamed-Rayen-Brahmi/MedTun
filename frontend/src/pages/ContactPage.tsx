import React, { useState } from 'react';

const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate form submission
    setTimeout(() => {
      setSubmitted(true);
      setIsSubmitting(false);
      setFormData({ name: '', email: '', subject: '', message: '' });
    }, 2000);
  };

  return (
    <div className="contact-page">
      {/* Header */}
      <section className="bg-primary text-white py-5">
        <div className="container">
          <div className="row">
            <div className="col-lg-8 mx-auto text-center">
              <h1 className="display-4 fw-bold mb-4">Contactez-nous</h1>
              <p className="lead">
                Nous sommes là pour vous aider. N'hésitez pas à nous contacter 
                pour toute question ou suggestion.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="container py-5">
        <div className="row">
          {/* Contact Form */}
          <div className="col-lg-8 mb-5">
            {submitted ? (
              <div className="card">
                <div className="card-body text-center py-5">
                  <i className="fas fa-check-circle fa-4x text-success mb-3"></i>
                  <h3 className="text-success">Message envoyé !</h3>
                  <p className="text-secondary">
                    Merci pour votre message. Nous vous répondrons dans les plus brefs délais.
                  </p>
                  <button 
                    className="btn btn-primary"
                    onClick={() => setSubmitted(false)}
                  >
                    Envoyer un autre message
                  </button>
                </div>
              </div>
            ) : (
              <div className="card">
                <div className="card-header">
                  <h3 className="card-title mb-0">Envoyer un message</h3>
                </div>
                <div className="card-body">
                  <form onSubmit={handleSubmit}>
                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label htmlFor="name" className="form-label">Nom complet</label>
                        <input
                          type="text"
                          className="form-control"
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                        />
                      </div>
                      <div className="col-md-6 mb-3">
                        <label htmlFor="email" className="form-label">Adresse email</label>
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
                    </div>
                    
                    <div className="mb-3">
                      <label htmlFor="subject" className="form-label">Sujet</label>
                      <select
                        className="form-select"
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Choisir un sujet</option>
                        <option value="support">Support technique</option>
                        <option value="appointment">Problème de rendez-vous</option>
                        <option value="doctor">Inscription médecin</option>
                        <option value="partnership">Partenariat</option>
                        <option value="other">Autre</option>
                      </select>
                    </div>
                    
                    <div className="mb-3">
                      <label htmlFor="message" className="form-label">Message</label>
                      <textarea
                        className="form-control"
                        id="message"
                        name="message"
                        rows={5}
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="Décrivez votre demande en détail..."
                        required
                      ></textarea>
                    </div>
                    
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status">
                            <span className="visually-hidden">Envoi...</span>
                          </span>
                          Envoi en cours...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-paper-plane me-2"></i>
                          Envoyer le message
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>

          {/* Contact Information */}
          <div className="col-lg-4">
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="card-title mb-0">Informations de contact</h5>
              </div>
              <div className="card-body">
                <div className="mb-3">
                  <i className="fas fa-map-marker-alt text-primary me-3"></i>
                  <strong>Adresse</strong><br />
                  <span className="text-secondary">
                    123 Avenue Habib Bourguiba<br />
                    1000 Tunis, Tunisie
                  </span>
                </div>
                
                <div className="mb-3">
                  <i className="fas fa-phone text-primary me-3"></i>
                  <strong>Téléphone</strong><br />
                  <a href="tel:+21671123456" className="text-decoration-none">
                    +216 71 123 456
                  </a>
                </div>
                
                <div className="mb-3">
                  <i className="fas fa-envelope text-primary me-3"></i>
                  <strong>Email</strong><br />
                  <a href="mailto:contact@medtun.tn" className="text-decoration-none">
                    contact@medtun.tn
                  </a>
                </div>
                
                <div className="mb-3">
                  <i className="fas fa-clock text-primary me-3"></i>
                  <strong>Horaires</strong><br />
                  <span className="text-secondary">
                    Lun - Ven: 8h00 - 18h00<br />
                    Sam: 8h00 - 12h00
                  </span>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h5 className="card-title mb-0">Suivez-nous</h5>
              </div>
              <div className="card-body">
                <div className="d-flex gap-3">
                  <a href="#" className="btn btn-outline-primary">
                    <i className="fab fa-facebook"></i>
                  </a>
                  <a href="#" className="btn btn-outline-info">
                    <i className="fab fa-twitter"></i>
                  </a>
                  <a href="#" className="btn btn-outline-success">
                    <i className="fab fa-whatsapp"></i>
                  </a>
                  <a href="#" className="btn btn-outline-primary">
                    <i className="fab fa-linkedin"></i>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
