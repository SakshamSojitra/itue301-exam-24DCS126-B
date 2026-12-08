import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/components.css';

export default function NavBar() {
  const { customer, role, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to={customer ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'} className="navbar-brand">
          <div className="brand-icon">📦</div>
          SwiftParcel
        </Link>

        <button className="navbar-hamburger" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? '✕' : '☰'}
        </button>

        <ul className={`navbar-links ${open ? 'open' : ''}`}>
          {!customer && (
            <>
              <li><NavLink to="/" onClick={() => setOpen(false)}>Login</NavLink></li>
              <li><NavLink to="/register" onClick={() => setOpen(false)}>Register</NavLink></li>
            </>
          )}
          {customer && role === 'customer' && (
            <>
              <li><NavLink to="/book" onClick={() => setOpen(false)}>Book Parcel</NavLink></li>
              <li><NavLink to="/my-parcels" onClick={() => setOpen(false)}>My Parcels</NavLink></li>
            </>
          )}
          {customer && role === 'agent' && (
            <li><NavLink to="/agent" onClick={() => setOpen(false)}>Agent Panel</NavLink></li>
          )}
          {customer && (
            <li>
              <button className="navbar-logout" onClick={handleLogout}>
                Logout ({customer.name?.split(' ')[0]})
              </button>
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
}
