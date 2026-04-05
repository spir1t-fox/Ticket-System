import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = ({ user, onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        FlowDesk
      </Link>
      
      <ul className="navbar-nav">
        {user.role === 'ADMIN' ? (
          <>
            <li>
              <Link to="/admin" className="nav-link">
                Dashboard
              </Link>
            </li>
            <li>
              <Link to="/raise-ticket" className="nav-link">
                Raise Ticket
              </Link>
            </li>
            <li>
              <Link to="/ticket-status" className="nav-link">
                Ticket Status
              </Link>
            </li>
          </>
        ) : (
          <>
            <li>
              <Link to="/dashboard" className="nav-link">
                Dashboard
              </Link>
            </li>
            <li>
              <Link to="/raise-ticket" className="nav-link">
                Raise Ticket
              </Link>
            </li>
            <li>
              <Link to="/ticket-status" className="nav-link">
                My Tickets
              </Link>
            </li>
          </>
        )}
        
        <li className="d-flex align-items-center gap-2">
          <span className="nav-link" style={{ padding: '0.5rem 0' }}>
            Welcome, {user.name}
          </span>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default Navbar;
