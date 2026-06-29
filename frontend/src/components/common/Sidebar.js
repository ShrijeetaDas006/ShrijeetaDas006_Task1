import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const UserNav = [
  { path: '/dashboard', icon: '🏠', label: 'Dashboard' },
  { path: '/build-pizza', icon: '🍕', label: 'Build Pizza' },
  { path: '/orders', icon: '📦', label: 'My Orders' },
];

const AdminNav = [
  { path: '/admin', icon: '📊', label: 'Dashboard' },
  { path: '/admin/orders', icon: '🛒', label: 'Manage Orders' },
  { path: '/admin/inventory', icon: '📦', label: 'Inventory' },
];

const Sidebar = ({ title }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navItems = user?.role === 'admin' ? AdminNav : UserNav;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <span>🍕</span> PizzaCraft
      </div>
      <nav className="sidebar-nav">
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/admin'}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-user">
        <div className="user-name" style={{ color: 'white', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#e63946,#c1121f)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.875rem', fontWeight: 700 }}>
            {user?.name?.charAt(0).toUpperCase()}
          </span>
          <div>
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{user?.role}</div>
          </div>
        </div>
        <button onClick={handleLogout} className="nav-item" style={{ marginTop: 12, color: 'rgba(255,255,255,0.5)' }}>
          <span className="nav-icon">🚪</span> Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
