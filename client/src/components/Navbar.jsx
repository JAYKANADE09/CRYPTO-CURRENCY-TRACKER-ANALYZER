import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout, updateCurrency } from '../store/authSlice';
import { setCurrency } from '../store/cryptoSlice';
import toast from 'react-hot-toast';
import './Navbar.css';

export default function Navbar() {
  const dispatch    = useDispatch();
  const navigate    = useNavigate();
  const location    = useLocation();
  const { user }    = useSelector((s) => s.auth);
  const { currency} = useSelector((s) => s.crypto);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const handleCurrencyToggle = () => {
    const next = currency === 'USD' ? 'INR' : 'USD';
    dispatch(setCurrency(next));
    dispatch(updateCurrency(next));
    toast.success(`Switched to ${next}`);
  };

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/portfolio', label: 'Portfolio',  icon: '💼' },
    { path: '/watchlist', label: 'Watchlist',  icon: '⭐' },
    { path: '/journal',   label: 'Journal',    icon: '📓' },
    { path: '/compare',   label: 'Compare',    icon: '⚖️' },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/dashboard" className="navbar-logo">
          <span className="logo-icon">₿</span>
          <span className="logo-text">CryptoTracker</span>
        </Link>

        <div className="navbar-links">
          {navLinks.map((l) => (
            <Link
              key={l.path}
              to={l.path}
              className={`nav-link ${location.pathname === l.path ? 'active' : ''}`}
            >
              <span>{l.icon}</span> {l.label}
            </Link>
          ))}
        </div>

        <div className="navbar-right">
          <button className="currency-toggle" onClick={handleCurrencyToggle} title="Toggle currency">
            {currency === 'USD' ? '$ USD' : '₹ INR'}
          </button>
          <div className="user-menu">
            <button className="user-avatar" onClick={() => setMenuOpen((p) => !p)}>
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </button>
            {menuOpen && (
              <div className="user-dropdown">
                <div className="dropdown-header">
                  <span className="dropdown-name">{user?.name}</span>
                  <span className="dropdown-email">{user?.email}</span>
                </div>
                <hr className="dropdown-divider" />
                <button className="dropdown-item danger" onClick={handleLogout}>
                  🚪 Logout
                </button>
              </div>
            )}
          </div>
          <button className="hamburger" onClick={() => setMenuOpen((p) => !p)}>☰</button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-menu">
          {navLinks.map((l) => (
            <Link key={l.path} to={l.path} className="mobile-link" onClick={() => setMenuOpen(false)}>
              {l.icon} {l.label}
            </Link>
          ))}
          <button className="mobile-link danger" onClick={handleLogout}>🚪 Logout</button>
        </div>
      )}
    </nav>
  );
}
