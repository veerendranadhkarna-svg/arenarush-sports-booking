import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';
import api from '../services/api';
import './Home.css';

export default function Home() {
  const [sports, setSports] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/sports').then(r => { setSports(r.data); setLoading(false); });
  }, []);

  const handleBook = (sport) => {
    if (!user) return navigate('/login');
    navigate(`/book/${sport.id}`, { state: { sport } });
  };

  return (
    <div className="home">
      {/* Hero */}
      <div className="hero">
        <div className="container">
          <div className="hero-badge">🏆 Hyderabad's Fiercest Sports Booking App</div>
          <h1 className="hero-title">
            Book Your Game.<br />
            <span className="hero-red">Own Your Time.</span>
          </h1>
          <p className="hero-subtitle">
            Cricket, Badminton, Tennis & more — book a slot in under 60 seconds.<br />
            Just ₹400/hour. No hidden fees.
          </p>
          <div className="hero-cta">
            {user ? (
              <button className="btn-primary hero-btn" onClick={() => document.getElementById('sports-section').scrollIntoView({ behavior: 'smooth' })}>
                Browse Sports ↓
              </button>
            ) : (
              <>
                <button className="btn-primary hero-btn" onClick={() => navigate('/register')}>Get Started Free</button>
                <button className="btn-outline hero-btn" onClick={() => navigate('/login')}>Log In</button>
              </>
            )}
          </div>
          <div className="hero-stats">
            <div className="stat"><span className="stat-num">8+</span><span className="stat-label">Sports</span></div>
            <div className="stat-divider" />
            <div className="stat"><span className="stat-num">₹400</span><span className="stat-label">Per Hour</span></div>
            <div className="stat-divider" />
            <div className="stat"><span className="stat-num">60s</span><span className="stat-label">To Book</span></div>
          </div>
        </div>
      </div>

      {/* Sports Grid */}
      <div className="container" id="sports-section">
        <h2 className="section-title">Choose Your Sport</h2>
        <p className="section-sub">All slots from 6 AM to 10 PM · ₹400/hour</p>

        {loading ? (
          <div className="loading-grid">
            {[...Array(8)].map((_, i) => <div key={i} className="sport-skeleton" />)}
          </div>
        ) : (
          <div className="sports-grid">
            {sports.map(sport => (
              <div key={sport.id} className="sport-card" onClick={() => handleBook(sport)}>
                <div className="sport-img-wrap">
                  <img src={sport.imageUrl} alt={sport.name} className="sport-img" onError={(e) => { e.target.onerror = null; e.target.src = `https://placehold.co/600x180/0a0a0a/e03030?text=${encodeURIComponent(sport.name)}`; }} />
                  <div className="sport-overlay">
                    <button className="book-now-btn">Book Now →</button>
                  </div>
                </div>
                <div className="sport-info">
                  <h3 className="sport-name">{sport.name}</h3>
                  <p className="sport-desc">{sport.description}</p>
                  <div className="sport-price">₹{sport.pricePerHour}<span>/hr</span></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Features */}
      <div className="features-section">
        <div className="container">
          <h2 className="section-title" style={{textAlign:'center'}}>Why ArenaRush?</h2>
          <div className="features-grid">
            {[
              { icon: '⚡', title: 'Instant Booking', desc: 'Real-time slot availability. Book in under 60 seconds.' },
              { icon: '🔒', title: 'Secure Payments', desc: 'Razorpay-powered. UPI, cards, netbanking — all supported.' },
              { icon: '📧', title: 'Email Confirmation', desc: 'Get your booking details instantly in your inbox.' },
              { icon: '↩️', title: 'Easy Cancellation', desc: 'Cancel anytime. Refund processed in 5-7 business days.' },
            ].map(f => (
              <div key={f.title} className="feature-card">
                <div className="feature-icon">{f.icon}</div>
                <h4>{f.title}</h4>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <footer className="footer">
        <div className="container">
          <p>© 2024 ArenaRush · Built for Hyderabad · Powered by Razorpay</p>
        </div>
      </footer>
    </div>
  );
}
