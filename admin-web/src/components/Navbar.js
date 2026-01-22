import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <div className="navbar">
      <Link to="/">📊 Orders (Dashboard)</Link>
      <Link to="/add-product">🍦 Add Ice Cream</Link>
      <Link to="/menu">📋 View Menu</Link>
    </div>
  );
};

export default Navbar;