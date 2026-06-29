import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', address: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { register } = useAuth();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await register(form);
      setSuccess('Account created! Please check your email to verify your account.');
      toast.success('Registration successful! Check your email.');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-brand">
        <span className="pizza-emoji">🍕</span>
        <h1>Join PizzaCraft</h1>
        <p>Create an account and start building your perfect custom pizza today!</p>
        <div style={{ marginTop: 40, display: 'flex', gap: 20, justifyContent: 'center' }}>
          {['🧄', '🫑', '🥓', '🌽', '🫒'].map(e => <span key={e} style={{ fontSize: '2rem' }}>{e}</span>)}
        </div>
      </div>
      <div className="auth-form-side">
        <div className="auth-card" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
          <h2>Create Account</h2>
          <p className="subtitle">Fill in your details to get started</p>
          {error && <div className="error-msg">⚠️ {error}</div>}
          {success && <div className="success-msg">✅ {success}</div>}
          {!success && (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Full Name *</label>
                <input name="name" value={form.name} onChange={handleChange} placeholder="John Doe" required />
              </div>
              <div className="form-group">
                <label>Email Address *</label>
                <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required />
              </div>
              <div className="form-group">
                <label>Password *</label>
                <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Min 6 characters" required minLength={6} />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input name="phone" value={form.phone} onChange={handleChange} placeholder="9876543210" />
              </div>
              <div className="form-group">
                <label>Delivery Address</label>
                <input name="address" value={form.address} onChange={handleChange} placeholder="123 Main Street, City" />
              </div>
              <button className="btn-primary" type="submit" disabled={loading}>
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          )}
          <div className="auth-link">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
