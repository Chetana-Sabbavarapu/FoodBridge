import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';
import { AiStudio } from './AiStudio';

export const AdminDashboard = () => {
  const { 
    donations, ngos, donors, verifyNgo, theme, toggleTheme, logout 
  } = useApp();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'users' | 'monitoring' | 'complaints' | 'settings'
  const [selectedPartner, setSelectedPartner] = useState(null);

  // Compute platform stats
  const completedDonations = donations.filter(d => d.status === 'completed');
  const foodSavedKg = completedDonations.reduce((acc, c) => acc + (parseInt(c.weight) || 5), 0) + 4200;
  const carbonSavedKg = (foodSavedKg * 2.5).toFixed(1);
  const peopleFed = completedDonations.reduce((acc, c) => acc + c.peopleServed, 0) + 12500;
  
  const pendingNgos = ngos.filter(n => !n.verified);
  const verifiedNgosCount = ngos.filter(n => n.verified).length;

  const handleExportData = (format) => {
    alert(`Generating platform-wide analytics report in ${format.toUpperCase()} format. Download started...`);
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar open">
        <div style={{ padding: '1.5rem 2rem', display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid var(--border)' }}>
          <span style={{ fontSize: '1.5rem' }}>🥦</span>
          <span style={{ fontFamily: 'var(--font-title)', fontWeight: 800, fontSize: '1.25rem', color: 'var(--primary)' }}>Food<span style={{ color: 'var(--accent)' }}>Bridge</span></span>
        </div>

        <div style={{ padding: '1rem 2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary-dark)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>A</div>
          <div>
            <h5 style={{ margin: 0, fontSize: '0.9rem' }}>Super Administrator</h5>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Core Systems Control</span>
          </div>
        </div>

        <nav style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', flexGrow: 1 }}>
          <button onClick={() => setActiveTab('overview')} className={`btn ${activeTab === 'overview' ? 'btn-primary' : 'btn-outline'}`} style={{ justifyContent: 'flex-start', border: 'none' }}><Icon name="dashboard" /> Command Center</button>
          <button onClick={() => setActiveTab('users')} className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-outline'}`} style={{ justifyContent: 'flex-start', border: 'none' }}><Icon name="users" /> Partner Management {pendingNgos.length > 0 && <span style={{ background: 'var(--danger)', color: '#fff', fontSize: '0.65rem', padding: '1px 5px', borderRadius: '50%', marginLeft: 'auto' }}>{pendingNgos.length}</span>}</button>
          <button onClick={() => setActiveTab('monitoring')} className={`btn ${activeTab === 'monitoring' ? 'btn-primary' : 'btn-outline'}`} style={{ justifyContent: 'flex-start', border: 'none' }}><Icon name="tracking" /> Donation Monitor</button>
          <button onClick={() => setActiveTab('complaints')} className={`btn ${activeTab === 'complaints' ? 'btn-primary' : 'btn-outline'}`} style={{ justifyContent: 'flex-start', border: 'none' }}><Icon name="complaint" /> Safety Complaints</button>
          <button onClick={() => setActiveTab('ai-studio')} className={`btn ${activeTab === 'ai-studio' ? 'btn-primary' : 'btn-outline'}`} style={{ justifyContent: 'flex-start', border: 'none' }}><Icon name="sparkles" /> AI Copilot Studio</button>
          <button onClick={() => setActiveTab('settings')} className={`btn ${activeTab === 'settings' ? 'btn-primary' : 'btn-outline'}`} style={{ justifyContent: 'flex-start', border: 'none' }}><Icon name="settings" /> Platform Rules</button>
          
          <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
            <button onClick={toggleTheme} className="btn btn-outline" style={{ width: '100%', justifyContent: 'flex-start', border: 'none' }}>
              <Icon name="sparkles" /> {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </button>
            <button onClick={logout} className="btn btn-outline text-danger" style={{ width: '100%', justifyContent: 'flex-start', border: 'none', color: 'var(--danger)' }}><Icon name="logout" /> Logout</button>
          </div>
        </nav>
      </aside>

      {/* Main Main Content */}
      <main className="main-content" style={{ paddingLeft: 'var(--sidebar-width)', paddingTop: 0 }}>
        {/* Top Navbar */}
        <div className="navbar glass" style={{ left: 'var(--sidebar-width)', height: '70px', position: 'sticky' }}>
          <h2 style={{ fontSize: '1.25rem' }}>
            {activeTab === 'overview' && 'System Analytics Center'}
            {activeTab === 'users' && 'Donor & NGO Directory'}
            {activeTab === 'monitoring' && 'Live Donation Monitor'}
            {activeTab === 'complaints' && 'Safety / Waste Redressal'}
            {activeTab === 'ai-studio' && 'AI Copilot Studio'}
            {activeTab === 'settings' && 'Platform Settings'}
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button onClick={() => handleExportData('excel')} className="btn btn-outline" style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}>📊 Export Excel</button>
            <button onClick={() => handleExportData('pdf')} className="btn btn-secondary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}>📄 Export PDF</button>
          </div>
        </div>

        {/* Dashboard Content */}
        <div className="content-wrapper">

          {/* 1. OVERVIEW VIEW */}
          {activeTab === 'overview' && (
            <div className="animate-fade-in">
              {/* Cards Grid */}
              <div className="dashboard-grid">
                <div className="dashboard-card">
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Registered Donors</span>
                  <span style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.5rem' }}>{donors.length}</span>
                  <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>Active food suppliers</div>
                </div>
                <div className="dashboard-card">
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Verified NGOs</span>
                  <span style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.5rem', color: 'var(--primary)' }}>{verifiedNgosCount}</span>
                  <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--danger)' }}>{pendingNgos.length} pending audit</div>
                </div>
                <div className="dashboard-card">
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Carbon Saved</span>
                  <span style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.5rem', color: '#4CAF50' }}>{carbonSavedKg} kg</span>
                  <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#4CAF50', fontWeight: 600 }}>Landfill offset metric</div>
                </div>
                <div className="dashboard-card">
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Meals Served</span>
                  <span style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.5rem' }}>{peopleFed.toLocaleString()}</span>
                  <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--primary)' }}>Nourished individuals</div>
                </div>
              </div>

              {/* Heatmaps / Fraud Alerts */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem', marginTop: '2rem' }}>
                <div className="dashboard-card">
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <Icon name="shield" color="var(--primary)" /> Real-Time Platform Fraud Log
                  </h3>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ padding: '0.75rem', background: 'rgba(239, 83, 80, 0.05)', borderRadius: '8px', borderLeft: '4px solid var(--danger)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <h5 style={{ margin: 0, fontSize: '0.85rem' }}>Anomaly: Rapid Expiry Alert</h5>
                        <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>Donor user listed item with &lt; 1 hour prepared-expiry delta.</p>
                      </div>
                      <span className="badge badge-danger">High Risk</span>
                    </div>

                    <div style={{ padding: '0.75rem', background: 'rgba(255, 152, 0, 0.05)', borderRadius: '8px', borderLeft: '4px solid var(--accent)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <h5 style={{ margin: 0, fontSize: '0.85rem' }}>NGO Delayed Pickup Warn</h5>
                        <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>Assigned truck stagnant at location for &gt; 30 minutes.</p>
                      </div>
                      <span className="badge badge-pending">Auditing</span>
                    </div>
                  </div>
                </div>

                <div className="dashboard-card" style={{ background: 'linear-gradient(135deg, rgba(46,125,50,0.05) 0%, rgba(255,152,0,0.05) 100%)' }}>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>🔥 Waste Heatmap Index</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Identifies peak zones for grocery/hotel food surplus discards.</p>
                  
                  {/* SVG Heatmap Mock */}
                  <div style={{ height: '140px', background: 'rgba(0,0,0,0.03)', borderRadius: '8px', border: '1px dashed var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: '20px', left: '80px', width: '30px', height: '30px', borderRadius: '50%', background: 'var(--danger)', filter: 'blur(10px)', opacity: 0.7 }}></div>
                    <div style={{ position: 'absolute', bottom: '40px', right: '100px', width: '40px', height: '40px', borderRadius: '50%', background: 'var(--accent)', filter: 'blur(15px)', opacity: 0.6 }}></div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-muted)' }}>Manyata Tech Park (94% Vol)</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. PARTNERS DIRECTORY VIEW */}
          {activeTab === 'users' && (
            <div className="animate-fade-in">
              {/* Verification log for pending NGOs */}
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>⚖️ Pending NGO Audits</h3>
              
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>NGO Legal Name</th>
                      <th>Email</th>
                      <th>Location Region</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Audit Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingNgos.length === 0 ? (
                      <tr>
                        <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                          No pending NGO verifications required. All partners audited!
                        </td>
                      </tr>
                    ) : (
                      pendingNgos.map(ngo => (
                        <tr key={ngo.id}>
                          <td><strong>{ngo.id}</strong></td>
                          <td><strong>{ngo.name}</strong></td>
                          <td>{ngo.email}</td>
                          <td>{ngo.address}</td>
                          <td><span className="badge badge-danger">Unverified</span></td>
                          <td style={{ textAlign: 'right' }}>
                            <button onClick={() => verifyNgo(ngo.id)} className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}>Approve Credentials</button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* General lists */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '1.5rem', marginTop: '2rem' }}>
                <div className="dashboard-card">
                  <h4 style={{ marginBottom: '1rem' }}>🏢 Registered Donors</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {donors.map(d => (
                      <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
                        <div>
                          <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{d.name}</span><br />
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{d.address}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span className="badge badge-success">{d.trustScore}% Trust</span>
                          <button onClick={() => setSelectedPartner({ type: 'donor', data: d })} className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem' }}>View Details</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="dashboard-card">
                  <h4 style={{ marginBottom: '1rem' }}>🤝 Verified NGOs</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {ngos.filter(n => n.verified).map(n => (
                      <div key={n.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
                        <div>
                          <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{n.name}</span><br />
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Volunteers: {n.volunteersCount}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span className="badge badge-success">{n.trustScore}% Score</span>
                          <button onClick={() => setSelectedPartner({ type: 'ngo', data: n })} className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem' }}>View Details</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. MONITORING VIEW */}
          {activeTab === 'monitoring' && (
            <div className="table-container animate-fade-in">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Donor Partner</th>
                    <th>NGO Partner</th>
                    <th>Food Item Details</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {donations.map(don => (
                    <tr key={don.id}>
                      <td><strong>{don.id}</strong></td>
                      <td>{don.donorName}</td>
                      <td>{don.assignedNgo || 'Awaiting Claim'}</td>
                      <td>{don.foodName} ({don.quantity})</td>
                      <td>
                        <span className={`badge ${don.status === 'completed' ? 'badge-success' : 'badge-pending'}`}>
                          {don.status}
                        </span>
                      </td>
                      <td>{don.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 4. COMPLAINTS VIEW */}
          {activeTab === 'complaints' && (
            <div className="dashboard-card animate-fade-in" style={{ maxWidth: '700px', margin: '0 auto' }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Icon name="complaint" color="var(--danger)" /> Waste & Safety Audits
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="glass" style={{ padding: '1rem', borderRadius: 'var(--radius)', borderLeft: '4px solid var(--danger)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>Complaint: Bad Smell reported</span>
                    <span className="badge badge-danger">Urgent</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    NGO volunteer Rohan reported food from Indiranagar outlet smelled sour during loading. Action: Cargo discarded, donor trust rating reduced by 5%.
                  </p>
                  <div style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Reference Donation: DON-002 • Date: 2026-07-09
                  </div>
                </div>

                <div className="glass" style={{ padding: '1rem', borderRadius: 'var(--radius)', borderLeft: '4px solid var(--accent)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>Complaint: Late Pickup Alert</span>
                    <span className="badge badge-pending">Resolved</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Tech Park kitchen reported volunteer delayed by 1 hour. Action: Rerouted and matched secondary nearby volunteer.
                  </p>
                  <div style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Reference Donation: DON-003 • Date: 2026-07-09
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 5. SETTINGS VIEW */}
          {activeTab === 'settings' && (
            <div className="dashboard-card animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Platform Variables & AI Weights</h3>
              <div className="form-group">
                <label className="form-label">Base Trust Rating Deduction (Expiry Violation)</label>
                <input type="number" className="form-input" defaultValue="5" />
              </div>
              <div className="form-group">
                <label className="form-label">Emergency Broadcast Radius (km)</label>
                <input type="number" className="form-input" defaultValue="8" />
              </div>
              <div className="form-group">
                <label className="form-label">AI Priority Weight (Time to Expiry)</label>
                <input type="number" className="form-input" defaultValue="70" />
              </div>
              <button onClick={() => alert('System parameters locked.')} className="btn btn-primary" style={{ marginTop: '1rem' }}>Save Updates</button>
            </div>
          )}

          {activeTab === 'ai-studio' && (
            <div className="animate-fade-in">
              <AiStudio />
            </div>
          )}

      {/* Partner Details Modal */}
      {selectedPartner && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass animate-fade-in" style={{ width: '100%', maxWidth: '450px', padding: '2rem', borderRadius: 'var(--radius)', background: 'var(--card)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '1.25rem', margin: 0, color: 'var(--primary)' }}>
                {selectedPartner.type === 'ngo' ? '🏢 NGO Partner Details' : '🤝 Food Donor Details'}
              </h3>
              <span className={`badge ${selectedPartner.type === 'ngo' ? 'badge-success' : 'badge-pending'}`} style={{ textTransform: 'uppercase' }}>
                {selectedPartner.type}
              </span>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.9rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Full Legal Name</span>
                <div style={{ fontWeight: 'bold', fontSize: '1.05rem', marginTop: '0.15rem' }}>{selectedPartner.data.name}</div>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Email Address</span>
                  <div style={{ marginTop: '0.15rem' }}>{selectedPartner.data.email}</div>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Phone Contact</span>
                  <div style={{ marginTop: '0.15rem' }}>{selectedPartner.data.phone || 'Not provided'}</div>
                </div>
              </div>

              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Physical Address</span>
                <div style={{ marginTop: '0.15rem' }}>{selectedPartner.data.address || 'Address Placeholder'}</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'var(--background)', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Trust Score Rating</span>
                  <div style={{ fontWeight: 'bold', color: 'var(--primary)', marginTop: '0.15rem' }}>{selectedPartner.data.trustScore}% Trust</div>
                </div>
                <div>
                  {selectedPartner.type === 'ngo' ? (
                    <>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Verified Volunteers</span>
                      <div style={{ fontWeight: 'bold', marginTop: '0.15rem' }}>{selectedPartner.data.volunteersCount} Drivers</div>
                    </>
                  ) : (
                    <>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Donations Listed</span>
                      <div style={{ fontWeight: 'bold', marginTop: '0.15rem' }}>{selectedPartner.data.donationsCount || 0} batches</div>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setSelectedPartner(null)} className="btn btn-primary" style={{ padding: '0.5rem 1.5rem' }}>Close Details</button>
            </div>
          </div>
        </div>
      )}
        </div>
      </main>
    </div>
  );
};
export default AdminDashboard;
