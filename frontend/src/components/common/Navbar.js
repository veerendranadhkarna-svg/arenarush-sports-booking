import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../services/AuthContext';
import './Navbar.css';

const LogoFlame = () => (
  <svg width="38" height="38" viewBox="0 0 90 90" fill="none">
    <rect width="90" height="90" rx="14" fill="#000"/>
    <path d="M45 10 C55 10 68 16 72 26 C76 36 73 44 68 50 C63 56 56 59 52 63 C48 67 47 72 45 75 C43 72 42 67 38 63 C34 59 27 56 22 50 C17 44 14 36 18 26 C22 16 35 10 45 10Z" fill="#c0392b" opacity="0.2"/>
    <path d="M45 14 C52 15 63 21 66 30 C69 39 65 47 60 52 C56 56 51 58 49 62 C47 65 46 70 45 73 C44 70 43 65 41 62 C39 58 34 56 30 52 C25 47 21 39 24 30 C27 21 38 15 45 14Z" fill="#e03030"/>
    <path d="M45 20 C50 21 57 26 59 33 C61 40 58 46 54 50 C51 53 48 55 47 58 C46 60 45 63 45 65 C45 63 44 60 43 58 C42 55 39 53 36 50 C32 46 29 40 31 33 C33 26 40 21 45 20Z" fill="#ff5555"/>
    <path d="M45 28 C49 29 53 32 54 37 C55 41 53 45 50 47 C48 49 46 50 45 52 C44 50 43 49 41 47 C38 45 36 41 37 37 C38 32 41 29 45 28Z" fill="#ff8888"/>
    <path d="M45 35 C47 36 49 38 49 41 C49 44 47 46 45 47 C43 46 41 44 41 41 C41 38 43 36 45 35Z" fill="#ffcccc"/>
    <path d="M30 52 C26 55 22 60 24 66 C26 71 32 73 36 70 C33 68 31 64 33 60 C29 58 29 54 30 52Z" fill="#c0392b"/>
    <path d="M60 52 C64 55 68 60 66 66 C64 71 58 73 54 70 C57 68 59 64 57 60 C61 58 61 54 60 52Z" fill="#c0392b"/>
  </svg>
);

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-logo">
          <LogoFlame />
          <div className="logo-text-wrap">
            <span className="logo-name">ArenaRush</span>
            <span className="logo-tag">Your game. Your arena.</span>
          </div>
        </Link>

        <div className="navbar-actions">
          {user ? (
            <>
              <span className="navbar-greeting">Hi, {user.name.split(' ')[0]}</span>
              <Link to="/my-bookings" className="btn-outline">My Bookings</Link>
              {isAdmin && <Link to="/admin" className="btn-outline">Admin</Link>}
              <button className="btn-primary" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-outline">Log in</Link>
              <Link to="/register" className="btn-primary">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
