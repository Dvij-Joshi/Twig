import React, { useState, useEffect } from 'react';

const Pro = () => {
  const [waitlistCount, setWaitlistCount] = useState(null);
  const [email, setEmail] = useState('');
  const [isWaitlistLoading, setIsWaitlistLoading] = useState(false);
  const [waitlistStatus, setWaitlistStatus] = useState('');

  const [surveyData, setSurveyData] = useState({
    features: [],
    price: '',
    role: '',
    source: ''
  });
  const [isSurveyLoading, setIsSurveyLoading] = useState(false);
  const [surveyStatus, setSurveyStatus] = useState('');
  const [surveyAgreed, setSurveyAgreed] = useState(false);

  useEffect(() => {
    // Fetch live waitlist count
    const fetchWaitlistCount = async () => {
      try {
        const res = await fetch('https://twig-server.onrender.com/api/waitlist/count');
        if (res.ok) {
          const data = await res.json();
          if (data.count) setWaitlistCount(data.count);
        }
      } catch (e) {
        console.error('Failed to fetch waitlist count', e);
      }
    };
    fetchWaitlistCount();
  }, []);

  const handleWaitlistSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    setIsWaitlistLoading(true);
    setWaitlistStatus('');

    try {
      const res = await fetch('https://twig-server.onrender.com/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      if (res.ok) {
        setWaitlistStatus('Joined!');
        setEmail('');
      } else {
        setWaitlistStatus('Failed to join');
      }
    } catch (e) {
      console.error(e);
      setWaitlistStatus('Error connecting');
    } finally {
      setIsWaitlistLoading(false);
    }
  };

  const handleFeatureToggle = (feature) => {
    setSurveyData(prev => {
      const features = prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature];
      return { ...prev, features };
    });
  };

  const handleSurveySubmit = async () => {
    setIsSurveyLoading(true);
    setSurveyStatus('');

    try {
      const res = await fetch('https://twig-server.onrender.com/api/survey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(surveyData)
      });
      
      if (res.ok) {
        setSurveyStatus('success');
      } else {
        setSurveyStatus('error');
      }
    } catch (e) {
      console.error(e);
      setSurveyStatus('error');
    } finally {
      setIsSurveyLoading(false);
    }
  };

  return (
    <section id="pro">
      <div className="container pro-unified-container">
        
        {/* Centered Header */}
        <div className="pro-header-center">
          <p className="pro-eyebrow">Coming Soon</p>
          <h2 className="pro-title">Twig Pro</h2>
          <p className="pro-subtitle">Supercharge your workflow with advanced tools.</p>
        </div>

        {/* 2-Column Grid */}
        <div className="pro-unified-grid">
          
          {/* Left Column: Features + Waitlist */}
          <div className="pro-grid-left">
            <h3 className="pro-list-title">Pro Features</h3>
            
            <div className="pro-features-list">
              <div className="pro-feature">
                <div className="pro-icon primary-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                </div>
                <div className="pro-text">
                  <h3>AI Commit Messages</h3>
                  <p>Generate descriptive commit messages instantly.</p>
                </div>
              </div>
              <div className="pro-feature">
                <div className="pro-icon tertiary-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
                </div>
                <div className="pro-text">
                  <h3>Fix Commit Author History</h3>
                  <p>Easily rewrite author details for past commits.</p>
                </div>
              </div>
              <div className="pro-feature">
                <div className="pro-icon primary-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>
                </div>
                <div className="pro-text">
                  <h3>Multiple Repo Tabs</h3>
                  <p>Manage several projects simultaneously in one window.</p>
                </div>
              </div>
              <div className="pro-feature">
                <div className="pro-icon tertiary-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                </div>
                <div className="pro-text">
                  <h3>Priority Support</h3>
                  <p>Get help faster when you need it most.</p>
                </div>
              </div>
            </div>

            <div className="pro-waitlist-box">
              <h4>Join the Waitlist</h4>
              <form id="waitlist-form" onSubmit={handleWaitlistSubmit}>
                <div className="waitlist-input-group">
                  <input 
                    type="email" 
                    placeholder="Your email address" 
                    required 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <button type="submit" className="primary-btn" disabled={isWaitlistLoading}>
                    {isWaitlistLoading ? 'Joining...' : (waitlistStatus === 'Joined!' ? 'Joined!' : 'Join Waitlist')}
                  </button>
                </div>
                {waitlistStatus && waitlistStatus !== 'Joined!' && <p style={{color: 'red', marginTop: '8px', fontSize: '13px'}}>{waitlistStatus}</p>}
              </form>
              <p className="waitlist-count">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '4px'}}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                {waitlistCount !== null ? waitlistCount.toLocaleString() : "..."} developers waiting
              </p>
            </div>
          </div>

          {/* Right Column: Survey */}
          <div className="pro-grid-right">
            <div className="survey-box">
              <h4 className="survey-box-title">Help shape Twig Pro</h4>
              
              {surveyStatus === 'success' ? (
                <p id="survey-success" className="success-msg">Thanks! Your response was recorded. 🎉</p>
              ) : (
                <div id="survey-list">
                  <div className="survey-q-group">
                    <p className="survey-q-title">Which features excite you most?</p>
                    <div className="survey-checkbox-list">
                      <label className="survey-cb"><input type="checkbox" name="feature" value="ai_commits" onChange={() => handleFeatureToggle('ai_commits')} /><span>AI Commit Messages</span></label>
                      <label className="survey-cb"><input type="checkbox" name="feature" value="fix_author" onChange={() => handleFeatureToggle('fix_author')} /><span>Fix Commit Author History</span></label>
                      <label className="survey-cb"><input type="checkbox" name="feature" value="repo_tabs" onChange={() => handleFeatureToggle('repo_tabs')} /><span>Multiple Repo Tabs</span></label>
                      <label className="survey-cb"><input type="checkbox" name="feature" value="conflict" onChange={() => handleFeatureToggle('conflict')} /><span>Conflict Resolver</span></label>
                      <label className="survey-cb"><input type="checkbox" name="feature" value="ai_summary" onChange={() => handleFeatureToggle('ai_summary')} /><span>AI Commit Summary</span></label>
                    </div>
                  </div>

                  <div className="survey-q-group">
                    <p className="survey-q-title">How much would you pay for Pro?</p>
                    <div className="survey-radio-grid">
                      <label className="survey-radio"><input type="radio" name="price" value="99" onChange={(e) => setSurveyData({...surveyData, price: e.target.value})} /><span>₹99/month</span></label>
                      <label className="survey-radio"><input type="radio" name="price" value="149" onChange={(e) => setSurveyData({...surveyData, price: e.target.value})} /><span>₹149/month</span></label>
                      <label className="survey-radio"><input type="radio" name="price" value="199" onChange={(e) => setSurveyData({...surveyData, price: e.target.value})} /><span>₹199/month</span></label>
                      <label className="survey-radio"><input type="radio" name="price" value="299" onChange={(e) => setSurveyData({...surveyData, price: e.target.value})} /><span>₹299/month</span></label>
                    </div>
                  </div>

                  <div className="survey-q-group">
                    <p className="survey-q-title">Your role?</p>
                    <select name="role" className="survey-dropdown" value={surveyData.role} onChange={(e) => setSurveyData({...surveyData, role: e.target.value})}>
                      <option value="" disabled>Select role...</option>
                      <option value="student">Student</option>
                      <option value="fresher">Junior Developer</option>
                      <option value="mid">Mid-level Developer</option>
                      <option value="senior">Senior Developer</option>
                      <option value="lead">Team Lead</option>
                    </select>
                  </div>

                  <div className="survey-q-group">
                    <p className="survey-q-title">How did you find Twig?</p>
                    <select name="source" className="survey-dropdown" value={surveyData.source} onChange={(e) => setSurveyData({...surveyData, source: e.target.value})}>
                      <option value="" disabled>Select source...</option>
                      <option value="github">GitHub</option>
                      <option value="reddit">Reddit</option>
                      <option value="google">Google</option>
                      <option value="friend">Friend / Colleague</option>
                    </select>
                  </div>
                  <div className="survey-q-group" style={{ marginTop: '16px' }}>
                    <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer', fontSize: '13px', color: 'var(--text-muted)' }}>
                      <input 
                        type="checkbox" 
                        checked={surveyAgreed} 
                        onChange={(e) => setSurveyAgreed(e.target.checked)} 
                        style={{ marginTop: '2px', accentColor: 'var(--primary)' }}
                      />
                      <span>
                        I agree to the <a href="/terms" target="_blank" style={{ color: 'var(--primary)', textDecoration: 'underline' }}>Terms of Service</a> and <a href="/privacy" target="_blank" style={{ color: 'var(--primary)', textDecoration: 'underline' }}>Privacy Policy</a>
                      </span>
                    </label>
                  </div>
                  
                  {surveyStatus === 'error' && <p style={{color: 'red', marginTop: '10px', fontSize: '14px', marginBottom: '10px'}}>Something went wrong, please try again.</p>}

                  <button 
                    type="button" 
                    id="survey-submit-btn" 
                    className="survey-submit-btn" 
                    onClick={handleSurveySubmit} 
                    disabled={isSurveyLoading || !surveyAgreed}
                    style={{ opacity: (!surveyAgreed || isSurveyLoading) ? 0.6 : 1, cursor: (!surveyAgreed || isSurveyLoading) ? 'not-allowed' : 'pointer' }}
                  >
                    {isSurveyLoading ? 'Submitting...' : 'Submit Feedback'}
                  </button>
                </div>
              )}
            </div>
          </div>
          
        </div>
      </div>
    </section>
  );
};

export default Pro;
