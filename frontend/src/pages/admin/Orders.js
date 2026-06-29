import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/common/Sidebar';
import { API } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = [
  { value: 'order_received', label: '✅ Order Received', cls: 'badge-blue' },
  { value: 'in_kitchen', label: '👨‍🍳 In Kitchen', cls: 'badge-yellow' },
  { value: 'sent_to_delivery', label: '🚴 Sent to Delivery', cls: 'badge-green' },
  { value: 'delivered', label: '🎉 Delivered', cls: 'badge-green' },
  { value: 'cancelled', label: '❌ Cancelled', cls: 'badge-red' },
];

const STATUS_MAP = {
  order_received: { cls: 'badge-blue', label: '✅ Received' },
  in_kitchen: { cls: 'badge-yellow', label: '👨‍🍳 In Kitchen' },
  sent_to_delivery: { cls: 'badge-green', label: '🚴 Delivery' },
  delivered: { cls: 'badge-green', label: '🎉 Delivered' },
  payment_pending: { cls: 'badge-gray', label: '⏳ Pending' },
  cancelled: { cls: 'badge-red', label: '❌ Cancelled' },
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusModal, setStatusModal] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [updating, setUpdating] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');

  const fetchOrders = async () => {
    try {
      const res = await API.get('/orders/admin/all');
      setOrders(res.data.orders);
    } catch {
      toast.error('Failed to load orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 15000);
    return () => clearInterval(interval);
  }, []);

  const filtered = filterStatus === 'all'
    ? orders
    : orders.filter(o => o.status === filterStatus);

  const openStatusModal = (order) => {
    setStatusModal(order);
    setNewStatus(order.status);
    setStatusNote('');
  };

  const handleUpdateStatus = async () => {
    if (!newStatus) return;
    setUpdating(true);
    try {
      await API.put(`/orders/admin/${statusModal._id}/status`, { status: newStatus, note: statusNote });
      toast.success('Order status updated! Customer notified via email.');
      setStatusModal(null);
      fetchOrders();
      if (selectedOrder?._id === statusModal._id) {
        const res = await API.get(`/orders/${statusModal._id}`);
        setSelectedOrder(res.data.order);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed.');
    } finally {
      setUpdating(false);
    }
  };

  const getNextStatus = (current) => {
    const flow = ['order_received', 'in_kitchen', 'sent_to_delivery', 'delivered'];
    const idx = flow.indexOf(current);
    return idx < flow.length - 1 ? flow[idx + 1] : null;
  };

  const handleQuickAdvance = async (order) => {
    const next = getNextStatus(order.status);
    if (!next) return;
    try {
      await API.put(`/orders/admin/${order._id}/status`, {
        status: next,
        note: `Status advanced to ${next.replace(/_/g, ' ')}`
      });
      toast.success(`Order advanced to: ${next.replace(/_/g, ' ')}`);
      fetchOrders();
    } catch {
      toast.error('Update failed.');
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="main-content">
        <div className="topbar">
          <h1>🛒 Manage Orders</h1>
          <button className="btn btn-outline" onClick={fetchOrders}>🔄 Refresh</button>
        </div>
        <div className="page-content">
          {/* Filter Tabs */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
            {[{ val: 'all', label: `All (${orders.length})` },
              { val: 'order_received', label: `✅ Received (${orders.filter(o => o.status === 'order_received').length})` },
              { val: 'in_kitchen', label: `👨‍🍳 Kitchen (${orders.filter(o => o.status === 'in_kitchen').length})` },
              { val: 'sent_to_delivery', label: `🚴 Delivery (${orders.filter(o => o.status === 'sent_to_delivery').length})` },
              { val: 'delivered', label: `🎉 Delivered (${orders.filter(o => o.status === 'delivered').length})` },
            ].map(f => (
              <button key={f.val}
                onClick={() => setFilterStatus(f.val)}
                className={`btn ${filterStatus === f.val ? 'btn-red' : 'btn-outline'}`}>
                {f.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: selectedOrder ? '1fr 380px' : '1fr', gap: 24, alignItems: 'start' }}>
            {/* Orders Table */}
            <div className="card">
              {loading ? (
                <div className="loading">⏳</div>
              ) : filtered.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📦</div>
                  <p>No orders found.</p>
                </div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Pizza</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Time</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(order => {
                      const s = STATUS_MAP[order.status] || { cls: 'badge-gray', label: order.status };
                      const next = getNextStatus(order.status);
                      const pizza = order.pizza;

                      return (
                        <tr key={order._id} style={{ cursor: 'pointer' }}>
                          <td onClick={() => setSelectedOrder(order)}>
                            <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#e63946' }}>
                              #{order._id.slice(-8).toUpperCase()}
                            </span>
                          </td>
                          <td onClick={() => setSelectedOrder(order)}>
                            <div style={{ fontWeight: 600 }}>{order.user?.name}</div>
                            <div style={{ fontSize: '0.78rem', color: '#9ca3af' }}>{order.user?.phone}</div>
                          </td>
                          <td onClick={() => setSelectedOrder(order)}>
                            <div style={{ fontSize: '0.82rem', color: '#374151' }}>
                              {pizza.base?.name} + {pizza.sauce?.name}
                            </div>
                            <div style={{ fontSize: '0.78rem', color: '#9ca3af' }}>
                              {pizza.cheese?.name}
                              {pizza.veggies?.length > 0 && `, +${pizza.veggies.length} veggie(s)`}
                              {pizza.meats?.length > 0 && `, +${pizza.meats.length} meat(s)`}
                            </div>
                          </td>
                          <td><strong>₹{order.totalPrice}</strong></td>
                          <td><span className={`badge ${s.cls}`}>{s.label}</span></td>
                          <td style={{ color: '#6b7280', fontSize: '0.8rem' }}>
                            {new Date(order.createdAt).toLocaleDateString()}<br />
                            <span style={{ fontSize: '0.75rem' }}>{new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 6, flexDirection: 'column' }}>
                              {next && (
                                <button
                                  className="btn btn-sm btn-green"
                                  onClick={() => handleQuickAdvance(order)}>
                                  → {next.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                                </button>
                              )}
                              <button
                                className="btn btn-sm btn-outline"
                                onClick={() => openStatusModal(order)}>
                                ✏️ Update Status
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {/* Order Detail Panel */}
            {selectedOrder && (
              <div className="card" style={{ position: 'sticky', top: 100 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.2rem' }}>
                    Order Details
                  </h3>
                  <button className="btn btn-sm btn-outline" onClick={() => setSelectedOrder(null)}>✕</button>
                </div>

                <div style={{ fontFamily: 'monospace', fontWeight: 700, color: '#e63946', fontSize: '1rem', marginBottom: 16 }}>
                  #{selectedOrder._id.slice(-8).toUpperCase()}
                </div>

                {/* Customer */}
                <div style={{ background: '#f9fafb', borderRadius: 10, padding: '14px 16px', marginBottom: 16 }}>
                  <div style={{ fontWeight: 700, marginBottom: 4 }}>👤 {selectedOrder.user?.name}</div>
                  <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>{selectedOrder.user?.email}</div>
                  {selectedOrder.user?.phone && <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>📞 {selectedOrder.user?.phone}</div>}
                </div>

                {/* Pizza details */}
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: '0.78rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Pizza</div>
                  {[
                    { label: 'Base', item: selectedOrder.pizza.base },
                    { label: 'Sauce', item: selectedOrder.pizza.sauce },
                    { label: 'Cheese', item: selectedOrder.pizza.cheese },
                  ].map(({ label, item }) => item && (
                    <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '0.875rem', borderBottom: '1px solid #f3f4f6' }}>
                      <span style={{ color: '#6b7280' }}>{label}</span>
                      <span style={{ fontWeight: 600 }}>{item.image} {item.name}</span>
                    </div>
                  ))}
                  {selectedOrder.pizza.veggies?.length > 0 && (
                    <div style={{ padding: '6px 0', fontSize: '0.875rem' }}>
                      <span style={{ color: '#6b7280', display: 'block', marginBottom: 4 }}>Toppings</span>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {selectedOrder.pizza.veggies.map(v => <span key={v._id} className="tag" style={{ fontSize: '0.75rem' }}>{v.image} {v.name}</span>)}
                        {selectedOrder.pizza.meats?.map(m => <span key={m._id} className="tag" style={{ fontSize: '0.75rem' }}>{m.image} {m.name}</span>)}
                      </div>
                    </div>
                  )}
                </div>

                {/* Delivery */}
                <div style={{ background: '#f9fafb', borderRadius: 10, padding: '12px 16px', marginBottom: 16, fontSize: '0.875rem' }}>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>📍 Delivery Address</div>
                  <div style={{ color: '#6b7280' }}>{selectedOrder.deliveryAddress}</div>
                  {selectedOrder.specialInstructions && (
                    <div style={{ marginTop: 8, color: '#6b7280' }}>
                      <span style={{ fontWeight: 600 }}>Note: </span>{selectedOrder.specialInstructions}
                    </div>
                  )}
                </div>

                {/* Total */}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderTop: '2px solid #e5e7eb', fontWeight: 700, marginBottom: 16 }}>
                  <span>Total</span>
                  <span style={{ color: '#e63946', fontSize: '1.2rem' }}>₹{selectedOrder.totalPrice}</span>
                </div>

                {/* Status history */}
                <div>
                  <div style={{ fontSize: '0.78rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>Status History</div>
                  {selectedOrder.statusHistory?.map((sh, i) => (
                    <div key={i} style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: '1px solid #f3f4f6', fontSize: '0.82rem' }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#e63946', marginTop: 4, flexShrink: 0 }} />
                      <div>
                        <div style={{ fontWeight: 600 }}>{sh.status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</div>
                        <div style={{ color: '#9ca3af', fontSize: '0.75rem' }}>{new Date(sh.timestamp).toLocaleString('en-IN')}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  className="btn btn-red"
                  style={{ width: '100%', marginTop: 20 }}
                  onClick={() => openStatusModal(selectedOrder)}>
                  ✏️ Update Status
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Status Update Modal */}
      {statusModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setStatusModal(null)}>
          <div className="modal">
            <h3>Update Order Status</h3>
            <p style={{ color: '#6b7280', marginBottom: 20, fontSize: '0.9rem' }}>
              Order #{statusModal._id.slice(-8).toUpperCase()} — Customer will be notified via email.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
              {STATUS_OPTIONS.map(opt => (
                <label
                  key={opt.value}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 16px',
                    border: `2px solid ${newStatus === opt.value ? '#e63946' : '#e5e7eb'}`,
                    borderRadius: 10,
                    cursor: 'pointer',
                    background: newStatus === opt.value ? 'rgba(230,57,70,0.04)' : 'white',
                    transition: 'all 0.15s',
                  }}>
                  <input
                    type="radio"
                    name="status"
                    value={opt.value}
                    checked={newStatus === opt.value}
                    onChange={() => setNewStatus(opt.value)}
                    style={{ accentColor: '#e63946' }}
                  />
                  <span style={{ fontWeight: 600 }}>{opt.label}</span>
                </label>
              ))}
            </div>

            <div className="form-group">
              <label>Note (optional)</label>
              <input
                value={statusNote}
                onChange={e => setStatusNote(e.target.value)}
                placeholder="e.g. Your pizza is being prepared by Chef Ramesh"
              />
            </div>

            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setStatusModal(null)}>Cancel</button>
              <button className="btn btn-red" onClick={handleUpdateStatus} disabled={updating || newStatus === statusModal.status}>
                {updating ? 'Updating...' : 'Update & Notify Customer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
