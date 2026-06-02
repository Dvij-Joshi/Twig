import React, { useState } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

const AdminLogin = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('https://twig-server.onrender.com/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (res.ok && data.token) {
        localStorage.setItem('adminToken', data.token);
        onLoginSuccess(data.token);
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      console.error(err);
      setError('Error connecting to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
      <Navbar />
      <div id="hero" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: '160px', paddingBottom: '80px', width: '100%' }}>
        <div className="hero-bg">
          <div className="orb orb-1"></div>
          <div className="orb orb-2"></div>
          <div className="orb orb-3"></div>
        </div>
        
        <div style={{ position: 'relative', zIndex: 2, background: '#FFFFFF', padding: '48px', borderRadius: '24px', width: '100%', maxWidth: '440px', boxShadow: '0 20px 40px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.05)', border: '1px solid var(--outline)' }}>
            <h2 style={{ textAlign: 'center', marginBottom: '24px', fontSize: '24px', fontWeight: '600', color: 'var(--text-main)', fontFamily: "'Playfair Display', serif" }}>Admin Login</h2>
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-main)', fontWeight: '500' }}>Email</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--outline)', background: 'var(--secondary)', color: 'var(--text-main)', fontSize: '15px', fontFamily: "'Inter', sans-serif" }}
                  required
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-main)', fontWeight: '500' }}>Password</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--outline)', background: 'var(--secondary)', color: 'var(--text-main)', fontSize: '15px', fontFamily: "'Inter', sans-serif" }}
                  required
                />
              </div>
              {error && <p style={{ color: '#CC785C', fontSize: '14px', margin: 0, fontWeight: '500' }}>{error}</p>}
              <button 
                type="submit" 
                className="primary-btn" 
                style={{ width: '100%', marginTop: '8px', display: 'flex', justifyContent: 'center' }}
                disabled={loading}
              >
                {loading ? 'Authenticating...' : 'Login'}
              </button>
            </form>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AdminLogin;
