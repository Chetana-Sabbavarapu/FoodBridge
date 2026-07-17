import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';
import { AiStudio } from './AiStudio';

export const NgoDashboard = () => {
  const { 
    currentUser, donations, acceptDonation, rejectDonation, 
    assignVolunteerToDonation, startPickupProcess, completePickupProcess,
    completeDelivery, activeTrackingDonation,
    simulationStep, theme, toggleTheme, logout, hungerAreas 
  } = useApp();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'requests' | 'map' | 'analytics' | 'profile'
  const [selectedRequest, setSelectedRequest] = useState(null); // for accepting/assigning workflow
  const [assignVolunteerName, setAssignVolunteerName] = useState('Rohan Sharma');
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [deliveryProofUrl, setDeliveryProofUrl] = useState('');
  
  // Custom canvas map ref
  const canvasRef = useRef(null);

  // Compute stats
  const pendingRequests = donations.filter(d => d.status === 'pending');
  const activeRequests = donations.filter(d => d.assignedNgo === currentUser?.name && d.status !== 'completed' && d.status !== 'rejected');
  const completedDonations = donations.filter(d => d.assignedNgo === currentUser?.name && d.status === 'completed');
  const totalFed = completedDonations.reduce((acc, c) => acc + c.peopleServed, 0) + 3800;

  // Draw the custom interactive map on the HTML5 Canvas
  useEffect(() => {
    if (activeTab === 'map' && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Theme colors
      const isDark = theme === 'dark';
      const bgGridColor = isDark ? '#1F2937' : '#E5E7EB';
      const textCol = isDark ? '#FFFFFF' : '#111827';
      
      // Draw grid background
      ctx.strokeStyle = bgGridColor;
      ctx.lineWidth = 0.5;
      for (let i = 0; i < canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
      for (let i = 0; i < canvas.height; i += 40) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
      }

      // Draw Legend
      ctx.font = 'bold 10px sans-serif';
      ctx.fillStyle = textCol;
      ctx.fillText('MAP LEGEND:', 15, 20);
      
      ctx.fillStyle = '#2E7D32'; // NGO (Green)
      ctx.beginPath(); ctx.arc(20, 35, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = textCol; ctx.fillText('NGO Headquarters', 32, 38);
      
      ctx.fillStyle = '#FF9800'; // Donor (Orange)
      ctx.beginPath(); ctx.arc(20, 55, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = textCol; ctx.fillText('Donor Locations', 32, 58);
      
      ctx.fillStyle = '#EF5350'; // Hunger Area (Red)
      ctx.beginPath(); ctx.arc(20, 75, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = textCol; ctx.fillText('Hunger Hotspots', 32, 78);

      // NGO Coordinates (Center)
      const ngoX = 250;
      const ngoY = 200;
      
      // Draw NGO HQ
      ctx.fillStyle = '#2E7D32';
      ctx.beginPath(); ctx.arc(ngoX, ngoY, 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.font = '10px Arial'; ctx.fillText('HQ', ngoX - 7, ngoY + 3);

      // Draw Hunger Hotspots (coordinates)
      const hotSpots = [
        { x: 100, y: 120, label: 'Hebbal Slum Area', severity: 'High' },
        { x: 420, y: 320, label: 'ORR Migrant Camp', severity: 'Medium' },
        { x: 120, y: 340, label: 'Railway Shelter', severity: 'Medium' }
      ];

      hotSpots.forEach(hs => {
        ctx.fillStyle = hs.severity === 'High' ? 'rgba(239, 83, 80, 0.2)' : 'rgba(239, 83, 80, 0.1)';
        ctx.beginPath(); ctx.arc(hs.x, hs.y, hs.severity === 'High' ? 35 : 20, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#EF5350';
        ctx.beginPath(); ctx.arc(hs.x, hs.y, 7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = textCol; ctx.font = '9px sans-serif';
        ctx.fillText(hs.label, hs.x - 40, hs.y - 12);
      });

      // Draw Donor Pins (based on current active requests)
      const mappedDonors = [
        { x: 120, y: 180, name: 'Sheraton Grand' },
        { x: 380, y: 140, name: 'Tech Park Cafe' },
        { x: 320, y: 280, name: 'Fresh Farms' }
      ];

      mappedDonors.forEach(donor => {
        ctx.fillStyle = '#FF9800';
        ctx.beginPath(); ctx.arc(donor.x, donor.y, 8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = textCol; ctx.font = 'bold 9px sans-serif';
        ctx.fillText(donor.name, donor.x - 30, donor.y - 12);
      });

      // Draw active route path if tracking is active
      if (activeTrackingDonation && activeTrackingDonation.status !== 'completed') {
        let targetDonor = mappedDonors[0]; // Sheraton Grand (default path)
        if (activeTrackingDonation.id === 'DON-003') targetDonor = mappedDonors[1];
        if (activeTrackingDonation.id === 'DON-002') targetDonor = mappedDonors[2];

        // Draw path HQ -> Donor -> Target Hunger Area (Hebbal)
        ctx.beginPath();
        ctx.strokeStyle = '#2196F3';
        ctx.lineWidth = 4;
        ctx.setLineDash([5, 5]); // dashed route
        ctx.moveTo(ngoX, ngoY);
        ctx.lineTo(targetDonor.x, targetDonor.y);
        ctx.lineTo(hotSpots[0].x, hotSpots[0].y); // route to shelter
        ctx.stroke();
        ctx.setLineDash([]); // reset

        // Draw vehicle position based on simulation step
        let vehX = ngoX;
        let vehY = ngoY;
        
        if (activeTrackingDonation.status === 'pickup_started') {
          // interpolate vehicle position
          const ratio = Math.min(1, simulationStep / 4);
          vehX = ngoX + (targetDonor.x - ngoX) * ratio;
          vehY = ngoY + (targetDonor.y - ngoY) * ratio;
        } else if (activeTrackingDonation.status === 'collected') {
          // sitting at donor location
          vehX = targetDonor.x;
          vehY = targetDonor.y;
        } else if (activeTrackingDonation.status === 'delivered') {
          vehX = hotSpots[0].x;
          vehY = hotSpots[0].y;
        }

        ctx.fillStyle = '#2196F3';
        ctx.beginPath(); ctx.arc(vehX, vehY, 10, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 8px Arial'; ctx.fillText('🚗', vehX - 6, vehY + 3);
      }
    }
  }, [activeTab, activeTrackingDonation, simulationStep, theme]);

  const triggerAccept = (req) => {
    setSelectedRequest(req);
    acceptDonation(req.id, currentUser?.name);
    setShowAssignModal(true);
  };

  const confirmVolunteerAssignment = () => {
    assignVolunteerToDonation(selectedRequest.id, assignVolunteerName);
    setShowAssignModal(false);
    
    // Auto shift view to map to watch simulation
    setActiveTab('map');
  };

  const handleStartPickup = (req) => {
    startPickupProcess(req.id);
  };

  const handleCollectedFood = (req) => {
    completePickupProcess(req.id);
  };

  const handleOpenDelivery = (req) => {
    setSelectedRequest(req);
    setShowDeliveryModal(true);
  };

  const confirmDeliveryProof = () => {
    completeDelivery(selectedRequest.id, deliveryProofUrl);
    setShowDeliveryModal(false);
    setSelectedRequest(null);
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
          <span style={{ fontSize: '1.75rem' }}>{currentUser?.logo || '🏢'}</span>
          <div>
            <h5 style={{ margin: 0, fontSize: '0.9rem' }}>{currentUser?.name}</h5>
            <span style={{ fontSize: '0.75rem', color: 'var(--accent-dark)', fontWeight: 600 }}>NGO Partner</span>
          </div>
        </div>

        <nav style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', flexGrow: 1 }}>
          <button onClick={() => setActiveTab('overview')} className={`btn ${activeTab === 'overview' ? 'btn-primary' : 'btn-outline'}`} style={{ justifyContent: 'flex-start', border: 'none' }}><Icon name="dashboard" /> Overview</button>
          <button onClick={() => setActiveTab('requests')} className={`btn ${activeTab === 'requests' ? 'btn-primary' : 'btn-outline'}`} style={{ justifyContent: 'flex-start', border: 'none' }}><Icon name="donate" /> Donation Requests {pendingRequests.length > 0 && <span style={{ background: 'var(--accent)', color: '#fff', fontSize: '0.65rem', padding: '1px 5px', borderRadius: '50%', marginLeft: 'auto' }}>{pendingRequests.length}</span>}</button>
          <button onClick={() => setActiveTab('map')} className={`btn ${activeTab === 'map' ? 'btn-primary' : 'btn-outline'}`} style={{ justifyContent: 'flex-start', border: 'none' }}><Icon name="map" /> Live Navigation Map</button>
          <button onClick={() => setActiveTab('analytics')} className={`btn ${activeTab === 'analytics' ? 'btn-primary' : 'btn-outline'}`} style={{ justifyContent: 'flex-start', border: 'none' }}><Icon name="chart" /> Reports & Analytics</button>
          <button onClick={() => setActiveTab('ai-studio')} className={`btn ${activeTab === 'ai-studio' ? 'btn-primary' : 'btn-outline'}`} style={{ justifyContent: 'flex-start', border: 'none' }}><Icon name="sparkles" /> AI Copilot Studio</button>
          <button onClick={() => setActiveTab('profile')} className={`btn ${activeTab === 'profile' ? 'btn-primary' : 'btn-outline'}`} style={{ justifyContent: 'flex-start', border: 'none' }}><Icon name="profile" /> NGO Settings</button>
          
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
            {activeTab === 'overview' && 'NGO Dashboard'}
            {activeTab === 'requests' && 'Surplus Food Ingestion Requests'}
            {activeTab === 'map' && 'Interactive Pickup Routing Navigation'}
            {activeTab === 'analytics' && 'Monthly Food Ingestion Metrics'}
            {activeTab === 'ai-studio' && 'AI Copilot Studio'}
            {activeTab === 'profile' && 'NGO Verification details'}
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div className="badge badge-success">
              ✓ Verified Partner
            </div>
            {/* Notification Bell */}
            <div style={{ position: 'relative', cursor: 'pointer' }}>
              <Icon name="bell" />
              <span style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'var(--accent)', color: '#fff', fontSize: '0.65rem', padding: '1px 5px', borderRadius: '50%', fontWeight: 'bold' }}>3</span>
            </div>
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
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Incoming Requests</span>
                  <span style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.5rem', color: 'var(--accent-dark)' }}>{pendingRequests.length}</span>
                  <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 600 }}>Action Required</div>
                </div>
                <div className="dashboard-card">
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Accepted (In Progress)</span>
                  <span style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.5rem', color: 'var(--info)' }}>{activeRequests.length}</span>
                  <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Under route transit</div>
                </div>
                <div className="dashboard-card">
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Completed Deliveries</span>
                  <span style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.5rem', color: 'var(--primary)' }}>{completedDonations.length}</span>
                  <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>100% success rate</div>
                </div>
                <div className="dashboard-card">
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total People Fed</span>
                  <span style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.5rem' }}>{totalFed}</span>
                  <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--primary)' }}>Cumulated count</div>
                </div>
              </div>

              {/* Table of active NGO pickups */}
              <div className="dashboard-card" style={{ marginTop: '2rem' }}>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '1.25rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <Icon name="tracking" color="var(--primary)" /> Active Route Ingestion Tracking
                </h3>
                {activeRequests.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                    <p>No active pickups at the moment. Browse the "Donation Requests" tab to claim surplus food listing!</p>
                  </div>
                ) : (
                  <div className="table-container" style={{ margin: 0, boxShadow: 'none', border: 'none' }}>
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Donor</th>
                          <th>Food Item</th>
                          <th>Volunteer</th>
                          <th>Status</th>
                          <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeRequests.map(req => (
                          <tr key={req.id}>
                            <td><strong>{req.id}</strong></td>
                            <td>{req.donorName}</td>
                            <td>{req.foodName}</td>
                            <td>{req.assignedVolunteer || 'Awaiting assignment'}</td>
                            <td><span className="badge badge-pending">{req.status}</span></td>
                            <td style={{ textAlign: 'right' }}>
                              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                {req.status === 'accepted' && (
                                  <button onClick={() => { setSelectedRequest(req); setShowAssignModal(true); }} className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Assign Volunteer</button>
                                )}
                                {req.status === 'ngo_assigned' && (
                                  <button onClick={() => handleStartPickup(req)} className="btn btn-accent" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Start Transit</button>
                                )}
                                {req.status === 'pickup_started' && (
                                  <button onClick={() => handleCollectedFood(req)} className="btn btn-primary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Mark Collected</button>
                                )}
                                {req.status === 'collected' && (
                                  <button onClick={() => handleOpenDelivery(req)} className="btn btn-primary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Submit Delivery Proof</button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Nearby Hunger Spots Card */}
              <div className="dashboard-card" style={{ marginTop: '2rem' }}>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '1.25rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <Icon name="marker" color="var(--danger)" /> Nearby Hunger Hotspots (Real-time Needs)
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                  {hungerAreas && hungerAreas.map(area => (
                    <div key={area.id} style={{ padding: '1rem', background: 'var(--background)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <span style={{ fontWeight: 'bold', fontSize: '0.95rem', color: 'var(--text-main)' }}>{area.name}</span>
                        <span className="badge badge-pending" style={{ background: 'var(--accent-light)', color: 'var(--accent-dark)' }}>{area.severity} Need</span>
                      </div>
                      <p style={{ margin: '0.25rem 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>👥 Feeding Target: <strong>{area.demandPeople} people</strong></p>
                      <p style={{ margin: '0.25rem 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>📍 Estimated Distance: <strong>{area.distance} km</strong></p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. REQUESTS TAB */}
          {activeTab === 'requests' && (
            <div className="animate-fade-in">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem' }}>Surplus Donation Requests In Area</h3>
              
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Donor</th>
                      <th>Food details</th>
                      <th>Estimated Weight</th>
                      <th>Freshness Grade</th>
                      <th>Priority Score</th>
                      <th style={{ textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingRequests.length === 0 ? (
                      <tr>
                        <td colSpan="7" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                          No pending food donation requests available currently.
                        </td>
                      </tr>
                    ) : (
                      pendingRequests.map(req => (
                        <tr key={req.id}>
                          <td><strong>{req.id}</strong></td>
                          <td><strong>{req.donorName}</strong><br /><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{req.pickupAddress}</span></td>
                          <td>{req.foodName} ({req.quantity})</td>
                          <td>{req.weight}</td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <span className="badge badge-success">{req.qualityGrade}</span>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{req.freshnessScore}% Fresh</span>
                            </div>
                          </td>
                          <td>
                            <span className="badge badge-pending" style={{ background: 'var(--accent-light)', color: 'var(--accent-dark)' }}>{req.priorityScore}/100</span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                              <button onClick={() => triggerAccept(req)} className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>Claim & Accept</button>
                              <button onClick={() => rejectDonation(req.id)} className="btn btn-outline" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', color: 'var(--danger)', borderColor: 'var(--danger)' }}>Decline</button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. MAP VIEW */}
          {activeTab === 'map' && (
            <div className="animate-fade-in">
              <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '1.5rem' }}>
                <div className="dashboard-card" style={{ padding: '1rem' }}>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>📍 Simulated Live Route Navigation Map</h3>
                  <canvas ref={canvasRef} width="500" height="400" className="map-canvas-container" style={{ width: '100%', height: '400px' }}></canvas>
                </div>

                <div className="dashboard-card">
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>📦 Selected Operations Center</h3>
                  
                  {activeTrackingDonation ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                      <div style={{ padding: '1rem', background: 'var(--background)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tracking ID</span>
                        <h4 style={{ margin: '0.1rem 0' }}>{activeTrackingDonation.id}</h4>
                        <span style={{ fontSize: '0.85rem' }}>{activeTrackingDonation.foodName} ({activeTrackingDonation.quantity})</span>
                      </div>

                      <div style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>
                        <p style={{ marginBottom: '0.5rem' }}><strong>Donor Location:</strong> {activeTrackingDonation.pickupAddress}</p>
                        <p style={{ marginBottom: '0.5rem' }}><strong>Assigned Volunteer:</strong> {activeTrackingDonation.assignedVolunteer || 'Awaiting assignment'}</p>
                        <p style={{ marginBottom: '0.5rem' }}><strong>Status:</strong> <span className="badge badge-success">{activeTrackingDonation.status}</span></p>
                      </div>

                      {/* Control center actions for active tracking simulation */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
                        {activeTrackingDonation.status === 'accepted' && (
                          <button onClick={() => { setSelectedRequest(activeTrackingDonation); setShowAssignModal(true); }} className="btn btn-primary" style={{ width: '100%' }}>Assign Volunteer</button>
                        )}
                        {activeTrackingDonation.status === 'ngo_assigned' && (
                          <button onClick={() => handleStartPickup(activeTrackingDonation)} className="btn btn-accent animate-pulse" style={{ width: '100%' }}>🚀 Start Volunteer Pickup route</button>
                        )}
                        {activeTrackingDonation.status === 'pickup_started' && (
                          <button onClick={() => handleCollectedFood(activeTrackingDonation)} className="btn btn-primary" style={{ width: '100%' }}>📦 Mark Food Collected at Donor Location</button>
                        )}
                        {activeTrackingDonation.status === 'collected' && (
                          <button onClick={() => handleOpenDelivery(activeTrackingDonation)} className="btn btn-primary" style={{ width: '100%' }}>🏆 Confirm Delivery to Shelter</button>
                        )}
                        {activeTrackingDonation.status === 'delivered' && (
                          <div style={{ padding: '0.75rem', background: 'var(--primary-light)', color: 'var(--primary)', borderRadius: '8px', textAlign: 'center', fontWeight: 'bold' }}>
                            🎉 Transit Complete. Delivery Proof Uploaded!
                          </div>
                        )}
                      </div>

                      {/* Mock QR code card for volunteer scanning */}
                      <div style={{ display: 'flex', gap: '1rem', border: '1px solid var(--border)', padding: '0.75rem', borderRadius: '8px', background: 'var(--background)' }}>
                        <div style={{ width: '60px', height: '60px', background: '#fff', border: '1px solid #000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.75rem', flexShrink: 0 }}>🔲</div>
                        <div>
                          <h5 style={{ margin: 0, fontSize: '0.85rem' }}>Secure QR Pick Card</h5>
                          <p style={{ margin: 0, fontSize: '0.7rem', color: 'var(--text-muted)' }}>Scan this code at Sheraton Grand loading bay for verification lock validation.</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
                      <p>Select or accept a donation route to begin live routing simulation on the canvas grid map.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 4. ANALYTICS VIEW */}
          {activeTab === 'analytics' && (() => {
            const receivedOrders = donations.filter(d => d.assignedNgo === currentUser?.name || d.status === 'completed' || d.status === 'accepted' || d.status === 'collected' || d.status === 'ngo_assigned' || d.status === 'pickup_started');
            const rejectedOrders = donations.filter(d => d.status === 'rejected');
            
            const baselineReceived = receivedOrders.length + 14;
            const baselineRejected = rejectedOrders.length + 3;
            const totalOrders = baselineReceived + baselineRejected;
            const receivedPct = Math.round((baselineReceived / totalOrders) * 100);
            const rejectedPct = 100 - receivedPct;

            return (
              <div className="animate-fade-in">
                <div className="dashboard-grid" style={{ marginBottom: '2rem' }}>
                  <div className="dashboard-card">
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Claims Received</span>
                    <span style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.5rem', color: 'var(--primary)' }}>{baselineReceived}</span>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>Accepted & processed food lists</div>
                  </div>
                  <div className="dashboard-card">
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Offers Declined / Rejected</span>
                    <span style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.5rem', color: 'var(--danger)' }}>{baselineRejected}</span>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--danger)', fontWeight: 600 }}>Declined surplus offers</div>
                  </div>
                </div>

                <div className="dashboard-card">
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '1.5rem' }}>Claims Reception vs Rejection Analytics</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem', alignItems: 'center' }}>
                    <div>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                        Real-time visualization of surplus food listing throughput. This ratio tracks the volume of donation offers successfully accepted by your dispatch team versus those declined.
                      </p>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.35rem' }}>
                            <span>Received Claims ({receivedPct}%)</span>
                            <strong>{baselineReceived} Listings</strong>
                          </div>
                          <div style={{ height: '8px', background: 'var(--border)', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{ width: `${receivedPct}%`, height: '100%', background: 'var(--primary)' }}></div>
                          </div>
                        </div>

                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.35rem' }}>
                            <span>Rejected Claims ({rejectedPct}%)</span>
                            <strong>{baselineRejected} Listings</strong>
                          </div>
                          <div style={{ height: '8px', background: 'var(--border)', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{ width: `${rejectedPct}%`, height: '100%', background: 'var(--danger)' }}></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                      <svg width="150" height="150" viewBox="0 0 42 42">
                        <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="var(--danger)" strokeWidth="4"></circle>
                        <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="var(--primary)" strokeWidth="4" 
                          strokeDasharray={`${receivedPct} ${rejectedPct}`} strokeDashoffset="25"></circle>
                      </svg>
                      <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.75rem', marginTop: '1.5rem' }}>
                        <span><span style={{ color: 'var(--primary)' }}>●</span> Claims Received</span>
                        <span><span style={{ color: 'var(--danger)' }}>●</span> Claims Rejected</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 5. PROFILE TAB */}
          {activeTab === 'profile' && (
            <div className="dashboard-card animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>NGO Settings & Volunteers</h3>
              <div className="form-group">
                <label className="form-label">NGO Legal Name</label>
                <input type="text" className="form-input" defaultValue={currentUser?.name} />
              </div>
              <div className="form-group">
                <label className="form-label">Assigned Core Region</label>
                <input type="text" className="form-input" defaultValue="Indiranagar Ward 82, Bangalore" />
              </div>
              <div className="form-group">
                <label className="form-label">Verified Volunteers Count</label>
                <input type="number" className="form-input" defaultValue={currentUser?.volunteersCount} />
              </div>
              <button onClick={() => alert('NGO profile records updated.')} className="btn btn-primary" style={{ marginTop: '1rem' }}>Save Updates</button>
            </div>
          )}

          {activeTab === 'ai-studio' && (
            <div className="animate-fade-in">
              <AiStudio />
            </div>
          )}

        </div>
      </main>

      {/* Volunteer Assignment Modal Popup */}
      {showAssignModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass animate-fade-in" style={{ width: '100%', maxWidth: '400px', padding: '2rem', borderRadius: 'var(--radius)', background: 'var(--card)' }}>
            <h3 style={{ marginBottom: '1rem' }}>Assign Route Volunteer</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>Select which verified volunteer will drive the pickup vehicle to Sheraton Grand.</p>
            
            <div className="form-group">
              <label className="form-label">Volunteer Name</label>
              <select className="form-input" value={assignVolunteerName} onChange={(e) => setAssignVolunteerName(e.target.value)}>
                <option>Rohan Sharma (Bike - Indiranagar)</option>
                <option>Amit Verma (Mini Truck - Hebbal)</option>
                <option>Deepak Sen (Van - Outer Ring Road)</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              <button onClick={confirmVolunteerAssignment} className="btn btn-primary" style={{ flex: 1 }}>Assign & Create QR Pick Card</button>
              <button onClick={() => setShowAssignModal(false)} className="btn btn-outline" style={{ flex: 1 }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Delivery confirmation modal */}
      {showDeliveryModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass animate-fade-in" style={{ width: '100%', maxWidth: '400px', padding: '2rem', borderRadius: 'var(--radius)', background: 'var(--card)' }}>
            <h3 style={{ marginBottom: '1rem' }}>Upload Delivery Verification Proof</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>Specify image URL or drop a photo showing successful distribution to the shelter home beneficiaries.</p>
            
            <div className="form-group">
              <label className="form-label">Distribution Photo URL</label>
              <input type="text" className="form-input" placeholder="e.g. http://images.unsplash.com/photo-..." value={deliveryProofUrl} onChange={(e) => setDeliveryProofUrl(e.target.value)} />
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              <button onClick={confirmDeliveryProof} className="btn btn-primary" style={{ flex: 1 }}>Submit Proof & Resolve</button>
              <button onClick={() => setShowDeliveryModal(false)} className="btn btn-outline" style={{ flex: 1 }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default NgoDashboard;
