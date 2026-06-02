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

  const StatCard = ({ title, value }) => (
    <div style={{ background: 'transparent', borderBottom: '1px solid var(--outline)', padding: '24px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <h3 style={{ fontSize: '15px', fontWeight: '500', color: 'var(--text-muted)', margin: 0, fontFamily: "'Inter', sans-serif" }}>{title}</h3>
      <p style={{ fontSize: '32px', fontWeight: '400', color: 'var(--text-main)', margin: 0, fontFamily: "'Playfair Display', serif" }}>{value.toLocaleString()}</p>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%', background: 'var(--secondary)' }}>
      <Navbar />
      <div style={{ flex: 1, paddingTop: '160px', paddingBottom: '80px', display: 'flex', flexDirection: 'column', width: '100%' }}>
        <div className="container" style={{ flex: 1, maxWidth: '800px', width: '100%', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '60px', borderBottom: '2px solid var(--text-main)', paddingBottom: '24px' }}>
            <div>
              <h1 style={{ fontSize: '48px', fontWeight: '400', fontFamily: "'Playfair Display', serif", color: 'var(--text-main)', margin: '0 0 12px 0', letterSpacing: '-0.02em' }}>Overview</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '16px', margin: 0 }}>Real-time ecosystem metrics.</p>
            </div>
            <button onClick={onLogout} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '14px', cursor: 'pointer', textDecoration: 'underline', padding: '0 0 4px 0' }}>Sign Out</button>
          </div>

          {error && <div style={{ color: '#CC785C', marginBottom: '24px', fontSize: '14px' }}>{error}</div>}

          {loading ? (
            <div style={{ display: 'flex', padding: '40px 0' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>Loading metrics...</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <StatCard title="Total Visits" value={stats.visits} />
              <StatCard title="App Downloads" value={stats.downloads} />
              <StatCard title="Waitlist Developers" value={stats.waitlist} />
              <StatCard title="Pro Surveys" value={stats.surveys} />
              <StatCard title="Bug Reports" value={stats.bugs} />
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AdminDashboard;

