import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/common/Sidebar';
import { API } from '../../context/AuthContext';

const STATUS_MAP = {
  payment_pending: { cls: 'badge-gray', label: '⏳ Pending Payment' },
  order_received: { cls: 'badge-blue', label: '✅ Order Received' },
  in_kitchen: { cls: 'badge-yellow', label: '👨‍🍳 In Kitchen' },
  sent_to_delivery: { cls: 'badge-green', label: '🚴 Out for Delivery' },
  delivered: { cls: 'badge-green', label: '🎉 Delivered' },
  cancelled: { cls: 'badge-red', label: '❌ Cancelled' },
};

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await API.get('/orders/my-orders');
        setOrders(res.data.orders);
      } catch { } finally { setLoading(false); }
    };
    fetch();
    const interval = setInterval(fetch, 15000); // Poll every 15s for status updates
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="main-content">
        <div className="topbar">
          <h1>📦 My Orders</h1>
          <Link to="/build-pizza" className="btn btn-red">+ New Pizza</Link>
        </div>
        <div className="page-content">
          {loading ? <div className="loading">⏳</div> : orders.length === 0 ? (
            <div className="card">
              <div className="empty-state">
                <div className="empty-icon">🍕</div>
                <h3 style={{ marginBottom: 8 }}>No orders yet!</h3>
                <p style={{ marginBottom: 20 }}>Start by building your custom pizza.</p>
                <Link to="/build-pizza" className="btn btn-red">Build a Pizza</Link>
              </div>
            </div>
          ) : (
            <div>
              {orders.map(order => {
                const s = STATUS_MAP[order.status] || { cls: 'badge-gray', label: order.status };
                const pizza = order.pizza;
                return (
                  <div key={order._id} className="card" style={{ marginBottom: 20 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                      <div>
                        <div style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '1.1rem', color: '#1a1a2e' }}>
                          #ORDER-{order._id.slice(-8).toUpperCase()}
                        </div>
                        <div style={{ color: '#6b7280', fontSize: '0.875rem', marginTop: 4 }}>
                          {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span className={`badge ${s.cls}`} style={{ marginBottom: 8, display: 'inline-block' }}>{s.label}</span>
                        <div style={{ fontWeight: 700, fontSize: '1.2rem', color: '#e63946' }}>₹{order.totalPrice}</div>
                      </div>
                    </div>

                    {/* Ingredients */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                      {pizza.base && <span className="tag">{pizza.base.image} {pizza.base.name} (Base)</span>}
                      {pizza.sauce && <span className="tag">{pizza.sauce.image} {pizza.sauce.name} (Sauce)</span>}
                      {pizza.cheese && <span className="tag">{pizza.cheese.image} {pizza.cheese.name} (Cheese)</span>}
                      {pizza.veggies?.map(v => <span key={v._id} className="tag">{v.image} {v.name}</span>)}
                      {pizza.meats?.map(m => <span key={m._id} className="tag">{m.image} {m.name}</span>)}
                    </div>

                    {/* Status tracker */}
                    {order.status !== 'payment_pending' && order.status !== 'cancelled' && (
                      <div style={{ background: '#f9fafb', borderRadius: 12, padding: '20px 16px', marginBottom: 16 }}>
                        <div className="status-tracker">
                          {['order_received', 'in_kitchen', 'sent_to_delivery', 'delivered'].map((st, idx, arr) => {
                            const statuses = ['order_received', 'in_kitchen', 'sent_to_delivery', 'delivered'];
                            const currentIdx = statuses.indexOf(order.status);
                            const isDone = currentIdx > idx;
                            const isActive = currentIdx === idx;
                            const icons = ['✅', '👨‍🍳', '🚴', '🎉'];
                            const labels = ['Received', 'In Kitchen', 'Delivery', 'Delivered'];
                            return (
                              <React.Fragment key={st}>
                                <div className="status-step">
                                  <div className={`status-circle${isDone ? ' done' : isActive ? ' active' : ''}`}>{icons[idx]}</div>
                                  <div className="status-label">{labels[idx]}</div>
                                </div>
                                {idx < arr.length - 1 && <div className={`status-line${isDone ? ' done' : ''}`} />}
                              </React.Fragment>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>📍 {order.deliveryAddress}</div>
                      <Link to={`/orders/${order._id}`} className="btn btn-outline btn-sm">View Details</Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyOrders;
