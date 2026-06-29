import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { API } from '../../context/AuthContext';

export const VerifyEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('verifying');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verify = async () => {
      try {
        const res = await API.get(`/auth/verify-email/${token}`);
        setMessage(res.data.message);
        setStatus('success');
      } catch (err) {
        setMessage(err.response?.data?.message || 'Verification failed.');
        setStatus('error');
      }
    };
    verify();
  }, [token]);

  return (
    <div style={{ minHeight: '100vh', background: '#1a1a2e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#242642', borderRadius: 20, padding: '48px 40px', maxWidth: 440, width: '100%', textAlign: 'center', color: 'white' }}>
        <div style={{ fontSize: '4rem', marginBottom: 20 }}>
          {status === 'verifying' ? '⏳' : status === 'success' ? '✅' : '❌'}
        </div>
        <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.8rem', marginBottom: 16 }}>
          {status === 'verifying' ? 'Verifying...' : status === 'success' ? 'Email Verified!' : 'Verification Failed'}
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: 32 }}>{message}</p>
        {status !== 'verifying' && <Link to="/login" style={{ background: 'linear-gradient(135deg,#c1121f,#e63946)', color: 'white', padding: '12px 32px', borderRadius: 10, textDecoration: 'none', fontWeight: 600 }}>Go to Login</Link>}
      </div>
    </div>
  );
};

export const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async e => {
    e.preventDefault(); setLoading(true); setError(''); setMsg('');
    try {
      const res = await API.post('/auth/forgot-password', { email });
      setMsg(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send reset email.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#1a1a2e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#242642', borderRadius: 20, padding: '48px 40px', maxWidth: 440, width: '100%', color: 'white' }}>
        <div style={{ textAlign: 'center', fontSize: '3rem', marginBottom: 20 }}>🔐</div>
        <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.8rem', marginBottom: 8 }}>Forgot Password?</h2>
        <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: 32, fontSize: '0.9rem' }}>Enter your email and we'll send a reset link.</p>
        {error && <div className="error-msg">⚠️ {error}</div>}
        {msg && <div className="success-msg">✅ {msg}</div>}
        {!msg && (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}
        <div className="auth-link"><Link to="/login">Back to Login</Link></div>
      </div>
    </div>
  );
};

export const ResetPassword = () => {
  const { token } = useParams();
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async e => {
    e.preventDefault(); setError(''); setLoading(true);
    if (form.password !== form.confirm) { setError('Passwords do not match.'); setLoading(false); return; }
    try {
      const res = await API.put(`/auth/reset-password/${token}`, { password: form.password });
      setMsg(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#1a1a2e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#242642', borderRadius: 20, padding: '48px 40px', maxWidth: 440, width: '100%', color: 'white' }}>
        <div style={{ textAlign: 'center', fontSize: '3rem', marginBottom: 20 }}>🔑</div>
        <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.8rem', marginBottom: 8 }}>Reset Password</h2>
        <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: 32, fontSize: '0.9rem' }}>Enter your new password below.</p>
        {error && <div className="error-msg">⚠️ {error}</div>}
        {msg && <div className="success-msg">✅ {msg} <Link to="/login" style={{ color: '#6ee7b7' }}>Sign in →</Link></div>}
        {!msg && (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>New Password</label>
              <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Min 6 characters" required minLength={6} />
            </div>
            <div className="form-group">
              <label>Confirm Password</label>
              <input type="password" value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} placeholder="Repeat password" required />
            </div>
            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
