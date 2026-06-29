import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}! 🍕`);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-brand">
        <span className="pizza-emoji">🍕</span>
        <h1>PizzaCraft</h1>
        <p>Build your dream pizza, slice by delicious slice. The best custom pizza experience, crafted for you.</p>
        <div style={{ marginTop: 40, display: 'flex', gap: 20, justifyContent: 'center' }}>
          {['🧀', '🍅', '🌶️', '🍄', '🥬'].map(e => <span key={e} style={{ fontSize: '2rem' }}>{e}</span>)}
        </div>
      </div>
      <div className="auth-form-side">
        <div className="auth-card">
          <h2>Welcome Back</h2>
          <p className="subtitle">Sign in to your account to continue</p>
          {error && <div className="error-msg">⚠️ {error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required autoFocus />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="••••••••" required />
            </div>
            <div style={{ textAlign: 'right', marginBottom: 20 }}>
              <Link to="/forgot-password" style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.875rem', textDecoration: 'none' }}>Forgot password?</Link>
            </div>
            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <div className="auth-link">
            Don't have an account? <Link to="/register">Create one</Link>
          </div>
          <div style={{ marginTop: 24, padding: 16, background: 'rgba(255,255,255,0.05)', borderRadius: 10, fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>
            <div style={{ marginBottom: 6, fontWeight: 600 }}>Demo Credentials:</div>
            <div>🔴 Admin: admin@pizzaapp.com / admin123</div>
            <div>🟢 User: user@pizzaapp.com / user123</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
