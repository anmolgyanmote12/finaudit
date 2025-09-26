import React from 'react';
import { Link } from 'react-router-dom';
import { FaHome } from 'react-icons/fa';
import './Navbar.css';

const TopNavbar = () => {
  return (
    <nav className="top-navbar">
      <div className="logo">
        <h2>Signature Verification</h2>
      </div>
      <div className="nav-links">
      <Link to="/dashboard" className="home-link">
        <FaHome className="home-icon" /> {/* Using the Home icon */}
      </Link>
      </div>
    </nav>
  );
};

export default TopNavbar;
