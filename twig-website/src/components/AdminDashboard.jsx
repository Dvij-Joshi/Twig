import React, { useState, useEffect } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

const AdminDashboard = ({ token, onLogout }) => {
  const [stats, setStats] = useState({
    visits: 0,
    downloads: 0,
    waitlist: 0,
    surveys: 0,
    bugs: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('https://twig-server.onrender.com/api/admin/stats', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (res.status === 401 || res.status === 403) {
          onLogout();
          return;
        }

        const data = await res.json();
        if (res.ok) {
          setStats(data);
        } else {
          setError(data.error || 'Failed to fetch stats');
        }
      } catch (err) {
        console.error(err);
        setError('Error connecting to server');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [token, onLogout]);

  const StatCard = ({ title, value, icon }) => (
    <div style={{ background: '#FFFFFF', border: '1px solid var(--outline)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px', boxShadow: '0 8px 30px rgba(0,0,0,0.04)', transition: 'transform 0.2s', cursor: 'default' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)' }}>
        {icon}
        <h3 style={{ fontSize: '15px', fontWeight: '600', margin: 0, fontFamily: "'Inter', sans-serif" }}>{title}</h3>
      </div>
      <p style={{ fontSize: '36px', fontWeight: '700', color: 'var(--text-main)', margin: 0, fontFamily: "'Inter', sans-serif" }}>{value.toLocaleString()}</p>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <div id="hero" style={{ flex: 1, padding: '80px 0', display: 'flex', flexDirection: 'column' }}>
        <div className="hero-bg">
          <div className="orb orb-1"></div>
          <div className="orb orb-2"></div>
          <div className="orb orb-3"></div>
        </div>
        
        <div className="container" style={{ position: 'relative', zIndex: 2, flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
            <h1 style={{ fontSize: '42px', fontWeight: '400', fontFamily: "'Playfair Display', serif", color: 'var(--text-main)', margin: 0 }}>Admin Dashboard</h1>
            <button onClick={onLogout} className="secondary-btn" style={{ padding: '8px 20px' }}>Logout</button>
          </div>

          {error && <div style={{ background: 'rgba(204, 120, 92, 0.1)', border: '1px solid rgba(204, 120, 92, 0.2)', padding: '16px', borderRadius: '8px', color: '#CC785C', marginBottom: '24px', fontWeight: '500' }}>{error}</div>}

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '16px', fontWeight: '500' }}>Loading statistics...</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px' }}>
              <StatCard 
                title="Website Visits" 
                value={stats.visits} 
                icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12h4l2-9 5 18 3-10h6"/></svg>}
              />
              <StatCard 
                title="App Downloads" 
                value={stats.downloads} 
                icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>}
              />
              <StatCard 
                title="Waitlist Developers" 
                value={stats.waitlist} 
                icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>}
              />
              <StatCard 
                title="Pro Surveys" 
                value={stats.surveys} 
                icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>}
              />
              <StatCard 
                title="Bug Reports" 
                value={stats.bugs} 
                icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 13.29c0-3.52-2.14-6.42-5.18-7.7A8 8 0 0 0 16 4a4 4 0 0 0-8 0c0 .54.1 1.05.28 1.52C5.16 6.87 3 9.77 3 13.29c0 1.95.83 3.7 2.15 4.96C5.07 19.34 5 20.65 5 22h14c0-1.35-.07-2.66-.15-3.75C20.17 16.99 21 15.24 21 13.29Z"/><path d="m14 12-2-2-2 2"/><path d="M12 10v6"/></svg>}
              />
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AdminDashboard;
