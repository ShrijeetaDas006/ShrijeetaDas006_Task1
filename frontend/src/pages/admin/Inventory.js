import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/common/Sidebar';
import { API } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const CATEGORIES = ['base', 'sauce', 'cheese', 'veggie', 'meat'];
const CAT_ICONS = { base: '🫓', sauce: '🍅', cheese: '🧀', veggie: '🥬', meat: '🍖' };
const CAT_LABELS = { base: 'Pizza Bases', sauce: 'Sauces', cheese: 'Cheeses', veggie: 'Veggies', meat: 'Meats' };

const EMPTY_FORM = { name: '', description: '', price: '', stock: '', threshold: 20, category: 'base', image: '', unit: 'units' };

const AdminInventory = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [restockModal, setRestockModal] = useState(null);
  const [restockQty, setRestockQty] = useState(10);
  const [saving, setSaving] = useState(false);

  const fetchItems = async () => {
    try {
      const res = await API.get('/inventory');
      setItems(res.data.items);
    } catch { toast.error('Failed to load inventory.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchItems(); }, []);

  const filteredItems = activeCategory === 'all' ? items : items.filter(i => i.category === activeCategory);

  const openAdd = () => { setForm(EMPTY_FORM); setEditItem(null); setShowModal(true); };
  const openEdit = (item) => { setForm({ ...item, price: item.price, stock: item.stock }); setEditItem(item); setShowModal(true); };

  const handleSave = async () => {
    if (!form.name || !form.price || !form.stock) { toast.error('Name, price, and stock are required.'); return; }
    setSaving(true);
    try {
      if (editItem) {
        await API.put(`/inventory/${editItem._id}`, form);
        toast.success('Item updated!');
      } else {
        await API.post('/inventory', form);
        toast.success('Item added!');
      }
      setShowModal(false);
      fetchItems();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed.');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      await API.delete(`/inventory/${id}`);
      toast.success('Item deleted.');
      fetchItems();
    } catch { toast.error('Delete failed.'); }
  };

  const handleRestock = async () => {
    try {
      await API.put(`/inventory/${restockModal._id}/restock`, { quantity: restockQty });
      toast.success(`Restocked ${restockQty} units!`);
      setRestockModal(null);
      fetchItems();
    } catch { toast.error('Restock failed.'); }
  };

  const getStockColor = (item) => {
    if (item.stock <= item.threshold) return '#e63946';
    if (item.stock <= item.threshold * 1.5) return '#f59e0b';
    return '#10b981';
  };

  const lowStockItems = items.filter(i => i.stock <= i.threshold);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="main-content">
        <div className="topbar">
          <h1>📦 Inventory Management</h1>
          <button className="btn btn-red" onClick={openAdd}>+ Add Item</button>
        </div>
        <div className="page-content">
          {/* Low stock alert */}
          {lowStockItems.length > 0 && (
            <div style={{ background: 'rgba(230,57,70,0.08)', border: '1.5px solid rgba(230,57,70,0.25)', borderRadius: 12, padding: '16px 20px', marginBottom: 24, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{ fontSize: '1.5rem' }}>⚠️</span>
              <div>
                <div style={{ fontWeight: 700, color: '#c1121f', marginBottom: 4 }}>Low Stock Alert</div>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  {lowStockItems.map(i => i.name).join(', ')} — below threshold. Consider restocking.
                </div>
              </div>
            </div>
          )}

          {/* Category Tabs */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
            <button onClick={() => setActiveCategory('all')} className={`btn ${activeCategory === 'all' ? 'btn-red' : 'btn-outline'}`}>
              All ({items.length})
            </button>
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setActiveCategory(cat)} className={`btn ${activeCategory === cat ? 'btn-red' : 'btn-outline'}`}>
                {CAT_ICONS[cat]} {CAT_LABELS[cat]} ({items.filter(i => i.category === cat).length})
              </button>
            ))}
          </div>

          {/* Table */}
          <div className="card">
            {loading ? <div className="loading">⏳</div> : (
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map(item => {
                    const stockPct = Math.min(100, Math.round((item.stock / Math.max(item.threshold * 3, item.stock)) * 100));
                    const stockColor = getStockColor(item);
                    return (
                      <tr key={item._id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span style={{ fontSize: '1.5rem' }}>{item.image || '🍕'}</span>
                            <div>
                              <div style={{ fontWeight: 600 }}>{item.name}</div>
                              <div style={{ fontSize: '0.8rem', color: '#9ca3af' }}>{item.description}</div>
                            </div>
                          </div>
                        </td>
                        <td><span className="badge badge-blue">{CAT_ICONS[item.category]} {item.category}</span></td>
                        <td><strong>₹{item.price}</strong></td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <div style={{ fontWeight: 700, color: stockColor }}>{item.stock} <span style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: 400 }}>/ min {item.threshold}</span></div>
                            <div className="stock-bar" style={{ width: 80 }}>
                              <div className="stock-bar-fill" style={{ width: `${stockPct}%`, background: stockColor }} />
                            </div>
                          </div>
                        </td>
                        <td>
                          {item.stock <= item.threshold
                            ? <span className="badge badge-red">⚠️ Low Stock</span>
                            : item.isAvailable
                              ? <span className="badge badge-green">✅ Available</span>
                              : <span className="badge badge-gray">❌ Unavailable</span>
                          }
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button className="btn btn-sm btn-green" onClick={() => { setRestockModal(item); setRestockQty(20); }}>+ Restock</button>
                            <button className="btn btn-sm btn-outline" onClick={() => openEdit(item)}>Edit</button>
                            <button className="btn btn-sm" style={{ background: '#fee2e2', color: '#c1121f' }} onClick={() => handleDelete(item._id)}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 560 }}>
            <h3>{editItem ? 'Edit Item' : 'Add New Item'}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group" style={{ gridColumn: '1/-1' }}>
                <label>Item Name *</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Thin Crust" />
              </div>
              <div className="form-group">
                <label>Category *</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{CAT_LABELS[c]}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Emoji / Image</label>
                <input value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} placeholder="🍕" />
              </div>
              <div className="form-group">
                <label>Price (₹) *</label>
                <input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="49" min={0} />
              </div>
              <div className="form-group">
                <label>Stock (units) *</label>
                <input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} placeholder="50" min={0} />
              </div>
              <div className="form-group">
                <label>Alert Threshold</label>
                <input type="number" value={form.threshold} onChange={e => setForm({ ...form, threshold: e.target.value })} placeholder="20" min={1} />
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}>
                <label>Description</label>
                <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Brief description" />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-red" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : editItem ? 'Save Changes' : 'Add Item'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Restock Modal */}
      {restockModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setRestockModal(null)}>
          <div className="modal">
            <h3>Restock: {restockModal.image} {restockModal.name}</h3>
            <p style={{ color: '#6b7280', marginBottom: 20 }}>Current stock: <strong>{restockModal.stock} units</strong></p>
            <div className="form-group">
              <label>Quantity to Add</label>
              <input type="number" value={restockQty} onChange={e => setRestockQty(parseInt(e.target.value))} min={1} />
            </div>
            <div style={{ background: '#f9fafb', borderRadius: 10, padding: '14px 16px', marginBottom: 20, fontSize: '0.9rem' }}>
              New stock will be: <strong>{restockModal.stock + (parseInt(restockQty) || 0)} units</strong>
            </div>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setRestockModal(null)}>Cancel</button>
              <button className="btn btn-green" onClick={handleRestock}>✅ Confirm Restock</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminInventory;
