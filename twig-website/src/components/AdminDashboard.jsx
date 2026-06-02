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

  const StatCard = ({ title, value, icon, trend, trendLabel, color }) => (
    <div style={{ background: '#FFFFFF', border: '1px solid var(--outline)', borderTop: `4px solid ${color}`, borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.03), 0 1px 3px rgba(0,0,0,0.02)', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', cursor: 'default' }}
         onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(0,0,0,0.08), 0 4px 10px rgba(0,0,0,0.03)'; }}
         onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.03), 0 1px 3px rgba(0,0,0,0.02)'; }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0, fontFamily: "'Inter', sans-serif" }}>{title}</h3>
          <p style={{ fontSize: '42px', fontWeight: '700', color: 'var(--text-main)', margin: '8px 0 0 0', fontFamily: "'Inter', sans-serif", lineHeight: '1' }}>{value.toLocaleString()}</p>
        </div>
        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: `${color}15`, color: color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {icon}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '16px', borderTop: '1px solid var(--outline)', marginTop: 'auto' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', background: 'rgba(57, 157, 146, 0.1)', color: '#399D92', padding: '2px 8px', borderRadius: '99px', fontSize: '12px', fontWeight: '600' }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>
          {trend}
        </span>
        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{trendLabel}</span>
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
      <Navbar />
      <div id="hero" style={{ flex: 1, paddingTop: '160px', paddingBottom: '80px', display: 'flex', flexDirection: 'column', width: '100%' }}>
        <div className="hero-bg">
          <div className="orb orb-1"></div>
          <div className="orb orb-2"></div>
          <div className="orb orb-3"></div>
        </div>
        
        <div className="container" style={{ position: 'relative', zIndex: 2, flex: 1, maxWidth: '1200px', width: '100%', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '48px', flexWrap: 'wrap', gap: '20px' }}>
            <div>
              <h1 style={{ fontSize: '42px', fontWeight: '400', fontFamily: "'Playfair Display', serif", color: 'var(--text-main)', margin: '0 0 8px 0' }}>Dashboard Overview</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '16px', margin: 0 }}>Real-time statistics for the Twig ecosystem.</p>
            </div>
            <button onClick={onLogout} className="secondary-btn" style={{ padding: '10px 24px', background: '#FFFFFF' }}>Log Out</button>
          </div>

          {error && <div style={{ background: 'rgba(204, 120, 92, 0.1)', border: '1px solid rgba(204, 120, 92, 0.2)', padding: '16px', borderRadius: '8px', color: '#CC785C', marginBottom: '24px', fontWeight: '500' }}>{error}</div>}

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '100px 0', flexDirection: 'column', gap: '16px' }}>
              <div style={{ width: '40px', height: '40px', border: '3px solid var(--outline)', borderTopColor: '#CC785C', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
              <p style={{ color: 'var(--text-muted)', fontSize: '15px', fontWeight: '500' }}>Syncing with database...</p>
              <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px' }}>
              <StatCard 
                title="Total Visits" 
                value={stats.visits} 
                trend="+12%" trendLabel="this week" color="#CC785C"
                icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12h4l2-9 5 18 3-10h6"/></svg>}
              />
              <StatCard 
                title="App Downloads" 
                value={stats.downloads} 
                trend="+4%" trendLabel="this week" color="#399D92"
                icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>}
              />
              <StatCard 
                title="Waitlist Developers" 
                value={stats.waitlist} 
                trend="+21%" trendLabel="this month" color="#4B6BFB"
                icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>}
              />
              <StatCard 
                title="Pro Surveys" 
                value={stats.surveys} 
                trend="+8%" trendLabel="this month" color="#E5A93D"
                icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>}
              />
              <StatCard 
                title="Bug Reports" 
                value={stats.bugs} 
                trend="-2%" trendLabel="this month" color="#9C528B"
                icon={<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 13.29c0-3.52-2.14-6.42-5.18-7.7A8 8 0 0 0 16 4a4 4 0 0 0-8 0c0 .54.1 1.05.28 1.52C5.16 6.87 3 9.77 3 13.29c0 1.95.83 3.7 2.15 4.96C5.07 19.34 5 20.65 5 22h14c0-1.35-.07-2.66-.15-3.75C20.17 16.99 21 15.24 21 13.29Z"/><path d="m14 12-2-2-2 2"/><path d="M12 10v6"/></svg>}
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
