import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Sidebar from '../../components/common/Sidebar';
import { API } from '../../context/AuthContext';

const STATUS_STEPS = [
  { key: 'order_received', icon: '✅', label: 'Order Received' },
  { key: 'in_kitchen', icon: '👨‍🍳', label: 'In Kitchen' },
  { key: 'sent_to_delivery', icon: '🚴', label: 'Out for Delivery' },
  { key: 'delivered', icon: '🎉', label: 'Delivered' },
];

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchOrder = async () => {
    try {
      const res = await API.get(`/orders/${id}`);
      setOrder(res.data.order);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => {
    fetchOrder();
    const interval = setInterval(fetchOrder, 10000);
    return () => clearInterval(interval);
  }, [id]);

  if (loading) return <div className="dashboard-layout"><Sidebar /><div className="main-content"><div className="loading">⏳</div></div></div>;
  if (!order) return <div className="dashboard-layout"><Sidebar /><div className="main-content"><div className="page-content"><p>Order not found.</p></div></div></div>;

  const currentIdx = STATUS_STEPS.findIndex(s => s.key === order.status);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="main-content">
        <div className="topbar">
          <div>
            <Link to="/orders" style={{ color: '#6b7280', fontSize: '0.875rem', textDecoration: 'none' }}>← My Orders</Link>
            <h1 style={{ marginTop: 4 }}>Order #{order._id.slice(-8).toUpperCase()}</h1>
          </div>
        </div>
        <div className="page-content" style={{ maxWidth: 800 }}>
          {/* Status Tracker */}
          {order.status !== 'payment_pending' && order.status !== 'cancelled' && (
            <div className="card">
              <h2>📍 Order Tracking</h2>
              <div className="status-tracker" style={{ marginTop: 20 }}>
                {STATUS_STEPS.map((st, idx) => {
                  const isDone = currentIdx > idx;
                  const isActive = currentIdx === idx;
                  return (
                    <React.Fragment key={st.key}>
                      <div className="status-step">
                        <div className={`status-circle${isDone ? ' done' : isActive ? ' active' : ''}`}>{st.icon}</div>
                        <div className="status-label">{st.label}</div>
                      </div>
                      {idx < STATUS_STEPS.length - 1 && <div className={`status-line${isDone ? ' done' : ''}`} />}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          )}

          {/* Order Info */}
          <div className="card">
            <h2>🍕 Your Custom Pizza</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
              {[
                { label: 'Base', item: order.pizza.base },
                { label: 'Sauce', item: order.pizza.sauce },
                { label: 'Cheese', item: order.pizza.cheese },
              ].map(({ label, item }) => item && (
                <div key={label} style={{ background: '#f9fafb', borderRadius: 10, padding: '14px 16px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
                  <div style={{ fontWeight: 600, marginTop: 4 }}>{item.image} {item.name}</div>
                  <div style={{ color: '#e63946', fontWeight: 700, marginTop: 2 }}>₹{item.price}</div>
                </div>
              ))}
            </div>
            {order.pizza.veggies?.length > 0 && (
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: '0.8rem', color: '#9ca3af', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Veggies & Toppings</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {order.pizza.veggies.map(v => <span key={v._id} className="tag">{v.image} {v.name}</span>)}
                  {order.pizza.meats?.map(m => <span key={m._id} className="tag">{m.image} {m.name}</span>)}
                </div>
              </div>
            )}
            <div style={{ borderTop: '2px solid #e5e7eb', paddingTop: 16, display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 600 }}>Total Amount</span>
              <span style={{ fontWeight: 700, fontSize: '1.3rem', color: '#e63946' }}>₹{order.totalPrice}</span>
            </div>
          </div>

          {/* Delivery Info */}
          <div className="card">
            <h2>📍 Delivery Information</h2>
            <div style={{ color: '#374151', fontSize: '0.95rem', lineHeight: 2 }}>
              <div><strong>Address:</strong> {order.deliveryAddress}</div>
              {order.specialInstructions && <div><strong>Special Instructions:</strong> {order.specialInstructions}</div>}
              <div><strong>Payment:</strong> <span style={{ color: '#10b981', fontWeight: 600 }}>{order.paymentStatus === 'paid' ? '✅ Paid' : '⏳ Pending'}</span></div>
              <div><strong>Ordered On:</strong> {new Date(order.createdAt).toLocaleString('en-IN')}</div>
            </div>
          </div>

          {/* Status History */}
          <div className="card">
            <h2>📋 Status History</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {order.statusHistory.map((sh, i) => (
                <div key={i} style={{ display: 'flex', gap: 16, alignItems: 'flex-start', padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#e63946', marginTop: 5, flexShrink: 0 }} />
                  <div>
                    <div style={{ fontWeight: 600 }}>{sh.status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</div>
                    <div style={{ color: '#6b7280', fontSize: '0.8rem' }}>{sh.note}</div>
                    <div style={{ color: '#9ca3af', fontSize: '0.75rem', marginTop: 2 }}>{new Date(sh.timestamp).toLocaleString('en-IN')}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
