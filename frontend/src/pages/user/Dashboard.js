import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/common/Sidebar';
import { useAuth } from '../../context/AuthContext';
import { API } from '../../context/AuthContext';

const PIZZA_VARIETIES = [
  { name: 'Margherita', emoji: '🍕', desc: 'Classic tomato, mozzarella & basil', price: '₹249', popular: true },
  { name: 'Pepperoni', emoji: '🍕', desc: 'Spicy pepperoni with cheese', price: '₹349' },
  { name: 'BBQ Chicken', emoji: '🍕', desc: 'Smoky BBQ sauce with grilled chicken', price: '₹379' },
  { name: 'Veggie Supreme', emoji: '🍕', desc: 'Loaded with fresh vegetables', price: '₹299' },
  { name: 'Four Cheese', emoji: '🍕', desc: 'Mozzarella, cheddar, parmesan & gouda', price: '₹399' },
  { name: 'Spicy Arrabbiata', emoji: '🍕', desc: 'Fiery arrabbiata with jalapeños', price: '₹329' },
];

const UserDashboard = () => {
  const { user } = useAuth();
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await API.get('/orders/my-orders');
        setRecentOrders(res.data.orders.slice(0, 3));
      } catch { } finally { setLoading(false); }
    };
    fetch();
  }, []);

  const statusBadge = (status) => {
    const map = {
      order_received: { cls: 'badge-blue', label: '✅ Received' },
      in_kitchen: { cls: 'badge-yellow', label: '👨‍🍳 In Kitchen' },
      sent_to_delivery: { cls: 'badge-green', label: '🚴 On the Way' },
      delivered: { cls: 'badge-green', label: '🎉 Delivered' },
      payment_pending: { cls: 'badge-gray', label: '⏳ Pending' },
      cancelled: { cls: 'badge-red', label: '❌ Cancelled' },
    };
    const s = map[status] || { cls: 'badge-gray', label: status };
    return <span className={`badge ${s.cls}`}>{s.label}</span>;
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="main-content">
        <div className="topbar">
          <h1>Welcome back, {user?.name?.split(' ')[0]}! 🍕</h1>
          <Link to="/build-pizza" className="btn btn-red">+ Build Your Pizza</Link>
        </div>
        <div className="page-content">
          {/* Hero CTA */}
          <div style={{ background: 'linear-gradient(135deg,#c1121f,#e63946)', borderRadius: 20, padding: '36px 40px', color: 'white', marginBottom: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', marginBottom: 8 }}>Build Your Custom Pizza 🍕</h2>
              <p style={{ opacity: 0.85, fontSize: '1rem', marginBottom: 20 }}>Choose your base, sauce, cheese, and toppings. Your pizza, your rules.</p>
              <Link to="/build-pizza" style={{ background: 'white', color: '#c1121f', padding: '12px 28px', borderRadius: 10, textDecoration: 'none', fontWeight: 700, fontSize: '0.95rem' }}>Start Building →</Link>
            </div>
            <div style={{ fontSize: '6rem', opacity: 0.9 }}>🍕</div>
          </div>

          {/* Pizza Varieties */}
          <div className="card">
            <h2>🍕 Our Pizza Varieties</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 16 }}>
              {PIZZA_VARIETIES.map(pizza => (
                <div key={pizza.name} style={{ border: '1.5px solid #e5e7eb', borderRadius: 14, padding: '20px 18px', position: 'relative', transition: 'all 0.2s', cursor: 'default' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = '#e63946'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e7eb'}
                >
                  {pizza.popular && <span style={{ position: 'absolute', top: 12, right: 12, background: '#e63946', color: 'white', borderRadius: 6, padding: '2px 10px', fontSize: '0.7rem', fontWeight: 700 }}>Popular</span>}
                  <div style={{ fontSize: '2.5rem', marginBottom: 10 }}>{pizza.emoji}</div>
                  <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 4 }}>{pizza.name}</div>
                  <div style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: 12 }}>{pizza.desc}</div>
                  <div style={{ fontWeight: 700, color: '#e63946', fontSize: '1.1rem' }}>{pizza.price}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2>📦 Recent Orders</h2>
              <Link to="/orders" className="btn btn-outline btn-sm">View All</Link>
            </div>
            {loading ? <div className="loading">⏳</div> : recentOrders.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🍕</div>
                <p>No orders yet. <Link to="/build-pizza" style={{ color: '#e63946', fontWeight: 600 }}>Build your first pizza!</Link></p>
              </div>
            ) : (
              <table>
                <thead><tr><th>Order ID</th><th>Total</th><th>Status</th><th>Date</th><th></th></tr></thead>
                <tbody>
                  {recentOrders.map(order => (
                    <tr key={order._id}>
                      <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>#{order._id.slice(-8).toUpperCase()}</td>
                      <td><strong>₹{order.totalPrice}</strong></td>
                      <td>{statusBadge(order.status)}</td>
                      <td style={{ color: '#6b7280', fontSize: '0.875rem' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td><Link to={`/orders/${order._id}`} className="btn btn-outline btn-sm">Track</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
