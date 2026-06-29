import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/common/Sidebar';
import { API } from '../../context/AuthContext';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalOrders: 0, pendingOrders: 0, totalRevenue: 0, lowStockCount: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, ordersRes] = await Promise.all([
          API.get('/orders/admin/stats'),
          API.get('/orders/admin/all'),
        ]);
        setStats(statsRes.data);
        setRecentOrders(ordersRes.data.orders.slice(0, 5));
      } catch { } finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const STATUS_MAP = {
    order_received: { cls: 'badge-blue', label: '✅ Received' },
    in_kitchen: { cls: 'badge-yellow', label: '👨‍🍳 In Kitchen' },
    sent_to_delivery: { cls: 'badge-green', label: '🚴 Delivery' },
    delivered: { cls: 'badge-green', label: '🎉 Delivered' },
    cancelled: { cls: 'badge-red', label: '❌ Cancelled' },
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="main-content">
        <div className="topbar">
          <h1>Admin Dashboard</h1>
          <div style={{ display: 'flex', gap: 12 }}>
            <Link to="/admin/orders" className="btn btn-red">Manage Orders</Link>
            <Link to="/admin/inventory" className="btn btn-outline">Inventory</Link>
          </div>
        </div>
        <div className="page-content">
          {/* Stats */}
          <div className="stat-grid">
            <div className="stat-card">
              <div className="stat-icon red">🛒</div>
              <div><div className="stat-val">{stats.totalOrders}</div><div className="stat-lbl">Total Orders</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon yellow">⏳</div>
              <div><div className="stat-val">{stats.pendingOrders}</div><div className="stat-lbl">Active Orders</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green">💰</div>
              <div><div className="stat-val">₹{stats.totalRevenue?.toLocaleString('en-IN')}</div><div className="stat-lbl">Total Revenue</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon red">⚠️</div>
              <div><div className="stat-val">{stats.lowStockCount}</div><div className="stat-lbl">Low Stock Items</div></div>
            </div>
          </div>

          {/* Recent Orders */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2>🛒 Recent Orders</h2>
              <Link to="/admin/orders" className="btn btn-outline btn-sm">View All</Link>
            </div>
            {loading ? <div className="loading">⏳</div> : recentOrders.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">📦</div><p>No orders yet.</p></div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map(order => {
                    const s = STATUS_MAP[order.status] || { cls: 'badge-gray', label: order.status };
                    return (
                      <tr key={order._id}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>#{order._id.slice(-8).toUpperCase()}</td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{order.user?.name}</div>
                          <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>{order.user?.email}</div>
                        </td>
                        <td><strong>₹{order.totalPrice}</strong></td>
                        <td><span className={`badge ${s.cls}`}>{s.label}</span></td>
                        <td style={{ color: '#6b7280', fontSize: '0.875rem' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                        <td>
                          <Link to={`/admin/orders`} className="btn btn-outline btn-sm">Manage</Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Quick Links */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <Link to="/admin/inventory" style={{ textDecoration: 'none' }}>
              <div className="card" style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
                <div style={{ fontSize: '3rem', marginBottom: 16 }}>📦</div>
                <h3 style={{ fontFamily: 'Playfair Display, serif', marginBottom: 8 }}>Inventory Management</h3>
                <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>Track pizza bases, sauces, cheeses, veggies, and meat stock levels.</p>
              </div>
            </Link>
            <Link to="/admin/orders" style={{ textDecoration: 'none' }}>
              <div className="card" style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
                <div style={{ fontSize: '3rem', marginBottom: 16 }}>🛒</div>
                <h3 style={{ fontFamily: 'Playfair Display, serif', marginBottom: 8 }}>Order Management</h3>
                <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>Manage incoming orders and update delivery status in real time.</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
