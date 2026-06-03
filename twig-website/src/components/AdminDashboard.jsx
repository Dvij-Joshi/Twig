import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

/* ─── tiny pure-SVG bar chart ─── */
const BarChart = ({ data, color = '#CC785C', height = 80 }) => {
  if (!data || data.length === 0) return <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No data yet</p>;
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height }}>
      {data.map((d, i) => (
        <div key={i} title={`${d.label}: ${d.value}`} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', height: '100%', justifyContent: 'flex-end' }}>
          <div style={{ width: '100%', background: color, opacity: 0.85, borderRadius: '3px 3px 0 0', height: `${(d.value / max) * 100}%`, minHeight: d.value > 0 ? '3px' : '0', transition: 'height 0.5s ease' }} />
        </div>
      ))}
    </div>
  );
};

/* ─── horizontal bar ─── */
const HBar = ({ label, value, max, color }) => (
  <div style={{ marginBottom: '14px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
      <span style={{ fontSize: '13px', color: 'var(--text-main)', fontWeight: 500 }}>{label}</span>
      <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600 }}>{value}</span>
    </div>
    <div style={{ background: 'var(--outline)', borderRadius: '99px', height: '6px', overflow: 'hidden' }}>
      <div style={{ width: `${(value / max) * 100}%`, height: '100%', background: color, borderRadius: '99px', transition: 'width 0.6s ease' }} />
    </div>
  </div>
);

/* ─── donut ring segment ─── */
const DonutChart = ({ segments }) => {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const COLORS = ['#CC785C', '#399D92', '#4B6BFB', '#E5A93D', '#9C528B'];
  let cumulative = 0;
  const r = 36, cx = 44, cy = 44, stroke = 14;
  const circumference = 2 * Math.PI * r;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
      <svg width="88" height="88" style={{ flexShrink: 0 }}>
        {segments.map((seg, i) => {
          const pct = seg.value / total;
          const offset = circumference * (1 - cumulative);
          const dash = circumference * pct;
          cumulative += pct;
          return (
            <circle key={i} cx={cx} cy={cy} r={r}
              fill="none" stroke={COLORS[i % COLORS.length]}
              strokeWidth={stroke}
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={offset}
              style={{ transform: 'rotate(-90deg)', transformOrigin: '44px 44px' }}
            />
          );
        })}
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {segments.map((seg, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: COLORS[i % COLORS.length], flexShrink: 0 }} />
            <span style={{ fontSize: '13px', color: 'var(--text-main)' }}>{seg.label}</span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginLeft: 'auto', paddingLeft: '12px' }}>{Math.round((seg.value / total) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ─── severity badge ─── */
const SevBadge = ({ s }) => {
  const map = { critical: ['#CC785C', '#fff3ef'], high: ['#E5A93D', '#fff9ee'], medium: ['#4B6BFB', '#eef1ff'], low: ['#399D92', '#edfaf9'] };
  const [fg, bg] = map[s] || ['#888', '#f0f0f0'];
  return <span style={{ background: bg, color: fg, fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '99px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s}</span>;
};

/* ─── KPI tile ─── */
const KPI = ({ label, value, sub, accent = '#CC785C' }) => (
  <div style={{ background: '#fff', border: '1px solid var(--outline)', borderRadius: '12px', padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
    <p style={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', margin: 0 }}>{label}</p>
    <p style={{ fontSize: '38px', fontFamily: "'Playfair Display', serif", fontWeight: 400, color: 'var(--text-main)', margin: 0, lineHeight: 1 }}>{value}</p>
    {sub && <p style={{ fontSize: '12px', color: accent, margin: 0, fontWeight: 500 }}>{sub}</p>}
  </div>
);

/* ─── section card ─── */
const Card = ({ title, children, span = 1 }) => (
  <div style={{ background: '#fff', border: '1px solid var(--outline)', borderRadius: '12px', padding: '24px 28px', gridColumn: `span ${span}` }}>
    <p style={{ fontSize: '12px', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '20px' }}>{title}</p>
    {children}
  </div>
);

/* ─── build 30-day array ─── */
const buildTimeSeries = (raw, dateField) => {
  const map = {};
  raw.forEach(r => {
    const key = `${r._id.year}-${String(r._id.month).padStart(2, '0')}-${String(r._id.day).padStart(2, '0')}`;
    map[key] = r.count;
  });
  const result = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    result.push({ label: key.slice(5), value: map[key] || 0 });
  }
  return result;
};

/* ════════════════════════════════════════════════════════════════
   Main Dashboard
   ════════════════════════════════════════════════════════════════ */
const AdminDashboard = ({ token, onLogout }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [lastRefresh, setLastRefresh] = useState(null);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('https://twig-server.onrender.com/api/admin/analytics', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 401 || res.status === 403) { onLogout(); return; }
      const json = await res.json();
      if (res.ok) {
        setData(json);
        setLastRefresh(new Date());
      } else {
        setError(json.error || 'Failed to fetch analytics');
      }
    } catch {
      setError('Could not connect to the server.');
    } finally {
      setLoading(false);
    }
  }, [token, onLogout]);

  useEffect(() => { fetchAnalytics(); }, [fetchAnalytics]);

  const TABS = ['overview', 'bugs', 'waitlist', 'surveys'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--secondary)' }}>
      <Navbar />

      {/* ── Top bar ── */}
      <div style={{ borderBottom: '1px solid var(--outline)', background: '#fff', paddingTop: '80px' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '20px 40px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: '32px', fontWeight: 400, color: 'var(--text-main)', margin: 0 }}>Analytics Dashboard</h1>
              {lastRefresh && <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '4px 0 0' }}>Last refreshed {lastRefresh.toLocaleTimeString()}</p>}
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <button onClick={fetchAnalytics} className="secondary-btn" style={{ padding: '8px 18px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
                Refresh
              </button>
              <button onClick={onLogout} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '13px', cursor: 'pointer', textDecoration: 'underline', padding: '4px' }}>Sign out</button>
            </div>
          </div>
          {/* Tabs */}
          <div style={{ display: 'flex', gap: '0' }}>
            {TABS.map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)} style={{
                background: 'transparent', border: 'none', borderBottom: activeTab === tab ? '2px solid #CC785C' : '2px solid transparent',
                color: activeTab === tab ? 'var(--text-main)' : 'var(--text-muted)', fontWeight: activeTab === tab ? 600 : 400,
                fontSize: '14px', padding: '10px 20px', cursor: 'pointer', textTransform: 'capitalize', borderRadius: 0,
                transition: 'all 0.15s'
              }}>{tab}</button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div style={{ flex: 1, maxWidth: '1280px', margin: '0 auto', padding: '32px 40px', width: '100%' }}>
        {error && <div style={{ background: '#fff3ef', border: '1px solid #CC785C33', borderRadius: '8px', padding: '14px 20px', color: '#CC785C', marginBottom: '24px', fontSize: '14px' }}>{error}</div>}

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', minHeight: '400px' }}>
            <div style={{ width: '36px', height: '36px', border: '3px solid var(--outline)', borderTopColor: '#CC785C', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Loading analytics data...</p>
            <style>{`@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}`}</style>
          </div>
        ) : data && (
          <>
            {/* ══ OVERVIEW TAB ══ */}
            {activeTab === 'overview' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {/* KPI row */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
                  <KPI label="Total Visits" value={data.totals.visits.toLocaleString()} accent="#399D92" />
                  <KPI label="Downloads" value={data.totals.downloads.toLocaleString()} sub={`${data.totals.conversionRate}% conversion`} />
                  <KPI label="Waitlist" value={data.totals.waitlist.toLocaleString()} accent="#4B6BFB" />
                  <KPI label="Surveys" value={data.totals.surveys.toLocaleString()} accent="#E5A93D" />
                  <KPI label="Bug Reports" value={data.totals.bugs.toLocaleString()} accent="#9C528B" />
                </div>

                {/* Conversion funnel */}
                <Card title="Acquisition Funnel">
                  {(() => {
                    const steps = [
                      { label: 'Website Visits', value: data.totals.visits },
                      { label: 'App Downloads', value: data.totals.downloads },
                      { label: 'Waitlist (Pro Interest)', value: data.totals.waitlist },
                      { label: 'Pro Surveys', value: data.totals.surveys },
                    ];
                    const max = steps[0].value || 1;
                    const COLORS = ['#CC785C', '#399D92', '#4B6BFB', '#E5A93D'];
                    return steps.map((s, i) => (
                      <div key={i} style={{ marginBottom: '16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                          <span style={{ fontSize: '14px', color: 'var(--text-main)', fontWeight: 500 }}>{s.label}</span>
                          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{i > 0 ? `${((s.value / (steps[i-1].value||1))*100).toFixed(1)}% from prev` : '100%'}</span>
                            <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-main)', minWidth: '50px', textAlign: 'right' }}>{s.value.toLocaleString()}</span>
                          </div>
                        </div>
                        <div style={{ background: 'var(--outline)', borderRadius: '4px', height: '10px', overflow: 'hidden' }}>
                          <div style={{ width: `${(s.value / max) * 100}%`, height: '100%', background: COLORS[i], borderRadius: '4px', transition: 'width 0.6s ease' }} />
                        </div>
                      </div>
                    ));
                  })()}
                </Card>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                  {/* Waitlist 30d */}
                  <Card title="Waitlist Signups — Last 30 Days">
                    <BarChart data={buildTimeSeries(data.waitlistOverTime)} color="#4B6BFB" height={100} />
                  </Card>
                  {/* Bug reports 30d */}
                  <Card title="Bug Reports — Last 30 Days">
                    <BarChart data={buildTimeSeries(data.bugsOverTime)} color="#CC785C" height={100} />
                  </Card>
                </div>
              </div>
            )}

            {/* ══ BUGS TAB ══ */}
            {activeTab === 'bugs' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                  {/* Severity donut */}
                  <Card title="By Severity">
                    <DonutChart segments={data.bugsBySeverity.map(b => ({ label: b._id || 'unknown', value: b.count }))} />
                  </Card>
                  {/* Severity bars */}
                  <Card title="Severity Breakdown">
                    {(() => {
                      const max = Math.max(...data.bugsBySeverity.map(b => b.count), 1);
                      const COLORS = { critical: '#CC785C', high: '#E5A93D', medium: '#4B6BFB', low: '#399D92' };
                      return data.bugsBySeverity.map(b => (
                        <HBar key={b._id} label={b._id || 'unknown'} value={b.count} max={max} color={COLORS[b._id] || '#888'} />
                      ));
                    })()}
                  </Card>
                </div>
                {/* Timeline */}
                <Card title="Bug Reports — Last 30 Days (Daily)">
                  <BarChart data={buildTimeSeries(data.bugsOverTime)} color="#CC785C" height={120} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>30 days ago</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Today</span>
                  </div>
                </Card>
                {/* Recent bugs table */}
                <Card title="Recent Bug Reports">
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--outline)' }}>
                          {['Title', 'Severity', 'Screen', 'Submitted'].map(h => (
                            <th key={h} style={{ textAlign: 'left', padding: '8px 12px', color: 'var(--text-muted)', fontWeight: 600, fontSize: '12px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {data.recentBugs.length === 0 ? (
                          <tr><td colSpan={4} style={{ padding: '20px 12px', color: 'var(--text-muted)', textAlign: 'center' }}>No bug reports yet</td></tr>
                        ) : data.recentBugs.map((bug, i) => (
                          <tr key={i} style={{ borderBottom: '1px solid var(--outline)' }}>
                            <td style={{ padding: '12px 12px', color: 'var(--text-main)', maxWidth: '280px' }}>
                              <span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{bug.title}</span>
                            </td>
                            <td style={{ padding: '12px 12px' }}><SevBadge s={bug.severity} /></td>
                            <td style={{ padding: '12px 12px', color: 'var(--text-muted)' }}>{bug.screen || '—'}</td>
                            <td style={{ padding: '12px 12px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{new Date(bug.submittedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              </div>
            )}

            {/* ══ WAITLIST TAB ══ */}
            {activeTab === 'waitlist' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                  <KPI label="Total Signups" value={data.totals.waitlist.toLocaleString()} accent="#4B6BFB" />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                  <Card title="Signups — Last 30 Days">
                    <BarChart data={buildTimeSeries(data.waitlistOverTime)} color="#4B6BFB" height={120} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>30 days ago</span>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Today</span>
                    </div>
                  </Card>
                  <Card title="Top Countries">
                    {data.waitlistByCountry.length === 0 ? (
                      <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No country data yet</p>
                    ) : (() => {
                      const max = Math.max(...data.waitlistByCountry.map(c => c.count), 1);
                      const COLORS = ['#CC785C', '#399D92', '#4B6BFB', '#E5A93D', '#9C528B', '#CC785C', '#399D92', '#4B6BFB'];
                      return data.waitlistByCountry.map((c, i) => (
                        <HBar key={c._id} label={c._id || 'Unknown'} value={c.count} max={max} color={COLORS[i % COLORS.length]} />
                      ));
                    })()}
                  </Card>
                </div>
              </div>
            )}

            {/* ══ SURVEYS TAB ══ */}
            {activeTab === 'surveys' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                  <KPI label="Total Responses" value={data.totals.surveys.toLocaleString()} accent="#E5A93D" />
                </div>
                {/* Feature votes */}
                <Card title="Most Requested Features">
                  {data.featureVotes.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No survey responses yet</p>
                  ) : (() => {
                    const max = Math.max(...data.featureVotes.map(f => f.votes), 1);
                    return data.featureVotes.map((f, i) => (
                      <HBar key={f._id} label={f._id} value={f.votes} max={max} color={i === 0 ? '#CC785C' : '#4B6BFB'} />
                    ));
                  })()}
                </Card>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                  <Card title="Pricing Preference">
                    {data.pricingBreakdown.length === 0
                      ? <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No data yet</p>
                      : <DonutChart segments={data.pricingBreakdown.map(p => ({ label: p._id, value: p.count }))} />}
                  </Card>
                  <Card title="User Role Breakdown">
                    {data.roleBreakdown.length === 0
                      ? <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No data yet</p>
                      : <DonutChart segments={data.roleBreakdown.map(r => ({ label: r._id, value: r.count }))} />}
                  </Card>
                </div>
              </div>
            )}
          </>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default AdminDashboard;
