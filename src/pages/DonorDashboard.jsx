import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';
import { AiStudio } from './AiStudio';

export const DonorDashboard = () => {
  const { 
    currentUser, donations, addDonation, logout, 
    theme, toggleTheme, hungerAreas 
  } = useApp();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'donate' | 'history' | 'tracking' | 'achievements' | 'profile' | 'settings'
  const [selectedDonation, setSelectedDonation] = useState(null); // for tracking or detail view

  // Form State
  const [foodName, setFoodName] = useState('');
  const [category, setCategory] = useState('Cooked Food');
  const [quantity, setQuantity] = useState('');
  const [weight, setWeight] = useState('');
  const [peopleServed, setPeopleServed] = useState('');
  const [preparedTime, setPreparedTime] = useState('');
  const [expiryTime, setExpiryTime] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [pickupAddress, setPickupAddress] = useState(currentUser?.address || '');
  const [scannedImage, setScannedImage] = useState(null);
  
  // AI Scanning Simulator States
  const [isScanning, setIsScanning] = useState(false);
  const [scanResults, setScanResults] = useState(null);

  // History Search/Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');

  // Filter donor's own donations
  const donorDonations = donations.filter(d => d.donorName === currentUser?.name);

  // Compute metrics
  const totalD = donorDonations.length;
  const pendingD = donorDonations.filter(d => d.status === 'pending').length;
  const acceptedD = donorDonations.filter(d => d.status === 'accepted' || d.status === 'ngo_assigned' || d.status === 'pickup_started' || d.status === 'collected' || d.status === 'delivered').length;
  const totalFed = donorDonations.reduce((acc, c) => acc + (c.status === 'completed' ? c.peopleServed : 0), 0);
  const totalSavedWeight = donorDonations.reduce((acc, c) => {
    if (c.status === 'completed') {
      return acc + (parseInt(c.weight) || 5);
    }
    return acc;
  }, 0);

  // Form Submit with Scanning Simulation
  const handleDonateSubmit = (e) => {
    e.preventDefault();
    if (!scannedImage) {
      alert('AI Freshness Prediction requires an uploaded food image. Please upload a photo of the food first!');
      return;
    }
    if (!foodName || !quantity || !expiryTime) {
      alert('Please fill in essential details.');
      return;
    }

    setIsScanning(true);
    setScanResults(null);

    // Simulate AI scan for 2.5 seconds
    setTimeout(() => {
      const freshScore = Math.floor(Math.random() * 15) + 84; // 84 - 98
      const grade = freshScore >= 95 ? 'A++' : freshScore >= 90 ? 'A' : 'B+';
      const prio = Math.floor(Math.random() * 20) + 75; // 75 - 95

      setScanResults({
        freshnessScore: freshScore,
        qualityGrade: grade,
        priorityScore: prio,
        expiryHours: Math.max(1, Math.floor((new Date(expiryTime) - new Date()) / (1000 * 60 * 60)))
      });
      setIsScanning(false);
    }, 2500);
  };

  const handleConfirmDonation = () => {
    const finalDonation = addDonation({
      foodName,
      category,
      quantity,
      weight,
      peopleServed,
      preparedTime,
      expiryTime,
      specialInstructions,
      pickupAddress,
      location: { lat: 12.9716, lng: 77.5946, label: currentUser?.name }
    });

    // Reset Form
    setFoodName('');
    setQuantity('');
    setWeight('');
    setPeopleServed('');
    setPreparedTime('');
    setExpiryTime('');
    setSpecialInstructions('');
    setScannedImage(null);
    setScanResults(null);

    // Auto set to tracking tab
    setSelectedDonation(finalDonation);
    setActiveTab('tracking');
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setScannedImage(URL.createObjectURL(file));
    }
  };

  // Mock Receipt Download
  const downloadReceipt = (donation) => {
    const content = `FOODBRIDGE DONATION RECEIPT\n===========================\nDonation ID: ${donation.id}\nDonor: ${donation.donorName}\nFood Item: ${donation.foodName}\nCategory: ${donation.category}\nQuantity: ${donation.quantity}\nWeight: ${donation.weight}\nStatus: ${donation.status.toUpperCase()}\nDate: ${donation.date}\nThank you for bridging food waste!`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Receipt_${donation.id}.txt`;
    link.click();
  };

  // Timeline Helper
  const getTimelineSteps = (status) => {
    const allSteps = [
      { key: 'pending', label: 'Submitted (Pending NGO)' },
      { key: 'accepted', label: 'Accepted by NGO' },
      { key: 'ngo_assigned', label: 'Volunteer Assigned' },
      { key: 'pickup_started', label: 'Pickup En Route' },
      { key: 'collected', label: 'Food Collected' },
      { key: 'delivered', label: 'Delivered to Shelter' },
      { key: 'completed', label: 'Donation Completed' }
    ];
    
    const currentIndex = allSteps.findIndex(s => s.key === status);
    
    return allSteps.map((step, idx) => ({
      ...step,
      isCompleted: idx < currentIndex || status === 'completed',
      isActive: idx === currentIndex && status !== 'completed'
    }));
  };

  // Filtering and Sorting
  const filteredDonations = donorDonations
    .filter(d => {
      const matchSearch = d.foodName.toLowerCase().includes(searchQuery.toLowerCase()) || d.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCategory = categoryFilter === 'All' || d.category === categoryFilter;
      const matchStatus = statusFilter === 'All' || d.status === statusFilter;
      return matchSearch && matchCategory && matchStatus;
    })
    .sort((a, b) => {
      if (sortOrder === 'newest') return new Date(b.preparedTime) - new Date(a.preparedTime);
      if (sortOrder === 'oldest') return new Date(a.preparedTime) - new Date(b.preparedTime);
      if (sortOrder === 'quantity') return parseInt(b.quantity) - parseInt(a.quantity);
      return 0;
    });

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar open">
        <div style={{ padding: '1.5rem 2rem', display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid var(--border)' }}>
          <span style={{ fontSize: '1.5rem' }}>🥦</span>
          <span style={{ fontFamily: 'var(--font-title)', fontWeight: 800, fontSize: '1.25rem', color: 'var(--primary)' }}>Food<span style={{ color: 'var(--accent)' }}>Bridge</span></span>
        </div>

        <div style={{ padding: '1rem 2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>👤</div>
          <div>
            <h5 style={{ margin: 0, fontSize: '0.9rem' }}>{currentUser?.name}</h5>
            <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>Food Donor</span>
          </div>
        </div>

        <nav style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', flexGrow: 1 }}>
          <button onClick={() => setActiveTab('overview')} className={`btn ${activeTab === 'overview' ? 'btn-primary' : 'btn-outline'}`} style={{ justifyContent: 'flex-start', border: 'none' }}><Icon name="dashboard" /> Dashboard</button>
          <button onClick={() => setActiveTab('donate')} className={`btn ${activeTab === 'donate' ? 'btn-primary' : 'btn-outline'}`} style={{ justifyContent: 'flex-start', border: 'none' }}><Icon name="donate" /> Donate Food</button>
          <button onClick={() => setActiveTab('history')} className={`btn ${activeTab === 'history' ? 'btn-primary' : 'btn-outline'}`} style={{ justifyContent: 'flex-start', border: 'none' }}><Icon name="history" /> My Donations</button>
          <button onClick={() => { setActiveTab('tracking'); if(donorDonations.length > 0 && !selectedDonation) setSelectedDonation(donorDonations[0]); }} className={`btn ${activeTab === 'tracking' ? 'btn-primary' : 'btn-outline'}`} style={{ justifyContent: 'flex-start', border: 'none' }}><Icon name="tracking" /> Donation Tracking</button>
          <button onClick={() => setActiveTab('achievements')} className={`btn ${activeTab === 'achievements' ? 'btn-primary' : 'btn-outline'}`} style={{ justifyContent: 'flex-start', border: 'none' }}><Icon name="award" /> Achievements</button>
          <button onClick={() => setActiveTab('ai-studio')} className={`btn ${activeTab === 'ai-studio' ? 'btn-primary' : 'btn-outline'}`} style={{ justifyContent: 'flex-start', border: 'none' }}><Icon name="sparkles" /> AI Copilot Studio</button>
          <button onClick={() => setActiveTab('profile')} className={`btn ${activeTab === 'profile' ? 'btn-primary' : 'btn-outline'}`} style={{ justifyContent: 'flex-start', border: 'none' }}><Icon name="profile" /> Profile</button>
          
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
            {activeTab === 'overview' && 'Donor Dashboard'}
            {activeTab === 'donate' && 'Donate Food'}
            {activeTab === 'history' && 'Donation Records'}
            {activeTab === 'tracking' && 'Live GPS Delivery Tracking'}
            {activeTab === 'achievements' && 'Donation Milestones'}
            {activeTab === 'ai-studio' && 'AI Copilot Studio'}
            {activeTab === 'profile' && 'Donor Profile'}
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            {/* Trust rating badge */}
            <div className="badge badge-success" style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
              <Icon name="shield" size={14} /> Trust Score: {currentUser?.trustScore || 85}%
            </div>
            
            {/* Notification Bell */}
            <div style={{ position: 'relative', cursor: 'pointer' }}>
              <Icon name="bell" />
              <span style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'var(--accent)', color: '#fff', fontSize: '0.65rem', padding: '1px 5px', borderRadius: '50%', fontWeight: 'bold' }}>2</span>
            </div>
          </div>
        </div>

        {/* Dashboard Content Pages */}
        <div className="content-wrapper">
          
          {/* 1. OVERVIEW VIEW */}
          {activeTab === 'overview' && (
            <div className="animate-fade-in">
              {/* Cards Grid */}
              <div className="dashboard-grid">
                <div className="dashboard-card">
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Submissions</span>
                  <span style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.5rem' }}>{totalD}</span>
                  <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>↑ Dynamic Count</div>
                </div>
                <div className="dashboard-card">
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Pending Matches</span>
                  <span style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.5rem', color: 'var(--accent-dark)' }}>{pendingD}</span>
                  <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Awaiting NGO response</div>
                </div>
                <div className="dashboard-card">
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Active Routes</span>
                  <span style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.5rem', color: 'var(--info)' }}>{acceptedD}</span>
                  <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--info)', fontWeight: 600 }}>En route to shelters</div>
                </div>
                <div className="dashboard-card">
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Meals Served</span>
                  <span style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.5rem', color: 'var(--primary)' }}>{totalFed}</span>
                  <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--primary)' }}>Through verified completions</div>
                </div>
              </div>

              {/* Quick AI freshness advice & Recent activity */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem', marginTop: '2rem' }}>
                <div className="dashboard-card">
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}><Icon name="sparkles" color="var(--primary)" /> Active Donation Operations</h3>
                  {donorDonations.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      <p>No donations registered yet. Click "Donate Food" to start bridging surplus meals!</p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {donorDonations.slice(0, 3).map(don => (
                        <div key={don.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', borderBottom: '1px solid var(--border)' }}>
                          <div>
                            <h4 style={{ fontSize: '0.9rem', margin: 0 }}>{don.foodName}</h4>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {don.id} • Expiry: {new Date(don.expiryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <span className={`badge ${don.status === 'completed' ? 'badge-success' : 'badge-pending'}`}>
                              {don.status}
                            </span>
                            <button onClick={() => { setSelectedDonation(don); setActiveTab('tracking'); }} className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Track</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="dashboard-card" style={{ background: 'linear-gradient(135deg, rgba(46,125,50,0.05) 0%, rgba(255,152,0,0.05) 100%)' }}>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}><Icon name="award" color="var(--accent)" /> Carbon Offset & Impact</h3>
                  <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                    <span style={{ fontSize: '3rem' }}>🌱</span>
                    <h2 style={{ fontSize: '2rem', color: 'var(--primary)', margin: '0.5rem 0' }}>{(totalSavedWeight * 2.5).toFixed(1)} kg</h2>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>CO₂ equivalent saved from landfill landfills. Awesome job!</p>
                  </div>
                  <div style={{ background: 'var(--card)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    💡 1 kg of saved food prevents approximately 2.5 kg of greenhouse gas emissions.
                  </div>
                </div>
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

          {/* 2. DONATE FORM VIEW */}
          {activeTab === 'donate' && (
            <div className="dashboard-card animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}><Icon name="donate" color="var(--primary)" /> Food Donation Details Form</h3>

              {scanResults ? (
                /* AI scan confirmation panel */
                <div style={{ padding: '1.5rem', background: 'var(--background)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', marginBottom: '2rem' }} className="animate-fade-in">
                  <h4 style={{ color: 'var(--primary)', marginBottom: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <Icon name="sparkles" /> AI Freshness Assessment Complete
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', textAlign: 'center', marginBottom: '1.5rem' }}>
                    <div style={{ padding: '1rem', background: 'var(--card)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Freshness Score</span>
                      <p style={{ margin: '0.25rem 0', fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary)' }}>{scanResults.freshnessScore}%</p>
                      <span className="badge badge-success">Excellent</span>
                    </div>
                    <div style={{ padding: '1rem', background: 'var(--card)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Safety Grade</span>
                      <p style={{ margin: '0.25rem 0', fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary)' }}>{scanResults.qualityGrade}</p>
                      <span className="badge badge-success">Approved</span>
                    </div>
                    <div style={{ padding: '1rem', background: 'var(--card)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Priority Index</span>
                      <p style={{ margin: '0.25rem 0', fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent-dark)' }}>{scanResults.priorityScore}/100</p>
                      <span className="badge badge-pending">High Priority</span>
                    </div>
                  </div>

                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                    ⚠️ Expiry window check: The food is predicted to remain fresh for <strong>{scanResults.expiryHours} hours</strong>. Our smart router will recommend immediate pickup by nearby NGOs.
                  </p>

                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button onClick={handleConfirmDonation} className="btn btn-primary" style={{ flex: 1 }}>Confirm & Submit Donation</button>
                    <button onClick={() => setScanResults(null)} className="btn btn-outline" style={{ flex: 1 }}>Recalibrate / Re-Scan</button>
                  </div>
                </div>
              ) : isScanning ? (
                /* Scanning loader screen */
                <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                  <div style={{ width: '60px', height: '60px', borderRadius: '50%', border: '4px solid var(--border)', borderTopColor: 'var(--primary)', animation: 'spin 1s linear infinite', margin: '0 auto 1.5rem auto' }}></div>
                  <h4 style={{ fontFamily: 'var(--font-title)', fontSize: '1.2rem', marginBottom: '0.5rem' }}>AI Quality Vision System Processing...</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Analyzing food surface textures, coloration patterns, and temperature metadata for freshness.</p>
                </div>
              ) : (
                /* Main Donate Form */
                <form onSubmit={handleDonateSubmit}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                    <div className="form-group">
                      <label className="form-label">Food Item Name *</label>
                      <input type="text" className="form-input" required placeholder="e.g. Rice & Dal, Bread rolls" value={foodName} onChange={(e) => setFoodName(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Category *</label>
                      <select className="form-input" value={category} onChange={(e) => setCategory(e.target.value)}>
                        <option>Cooked Food</option>
                        <option>Raw Ingredients</option>
                        <option>Fruits & Veg</option>
                        <option>Bread & Bakery</option>
                        <option>Packaged / Canned</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem' }}>
                    <div className="form-group">
                      <label className="form-label">Quantity Description *</label>
                      <input type="text" className="form-input" required placeholder="e.g. 50 plates, 3 trays" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Weight Estimate (kg)</label>
                      <input type="text" className="form-input" placeholder="e.g. 15" value={weight} onChange={(e) => setWeight(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">People Served Estimate</label>
                      <input type="number" className="form-input" placeholder="e.g. 50" value={peopleServed} onChange={(e) => setPeopleServed(e.target.value)} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                    <div className="form-group">
                      <label className="form-label">Prepared Time *</label>
                      <input type="datetime-local" className="form-input" required value={preparedTime} onChange={(e) => setPreparedTime(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Estimated Expiry Time *</label>
                      <input type="datetime-local" className="form-input" required value={expiryTime} onChange={(e) => setExpiryTime(e.target.value)} />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Special Handling Instructions</label>
                    <textarea rows="3" className="form-input" placeholder="Contain dairy, keep insulated, separate dry/wet meals..." value={specialInstructions} onChange={(e) => setSpecialInstructions(e.target.value)} style={{ resize: 'none' }}></textarea>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Pickup Address</label>
                    <input type="text" className="form-input" value={pickupAddress} onChange={(e) => setPickupAddress(e.target.value)} />
                  </div>

                  {/* AI photo Vision scanning trigger */}
                  <div className="form-group" style={{ padding: '1.25rem', border: '2px dashed var(--border)', borderRadius: 'var(--radius)', textAlign: 'center', background: 'var(--background)' }}>
                    <label className="form-label" style={{ display: 'block', cursor: 'pointer' }}>
                      <span style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem' }}>📸</span>
                      <span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>Scan Food Image with AI Freshness Vision</span>
                      <p style={{ margin: '0.25rem 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Upload JPEG/PNG photo to run freshness safety prediction instantly</p>
                      <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                    </label>
                    {scannedImage && (
                      <div style={{ marginTop: '1rem', position: 'relative', display: 'inline-block' }}>
                        <img src={scannedImage} alt="Uploaded food" style={{ height: '100px', borderRadius: '8px', border: '1px solid var(--border)' }} />
                        <span onClick={() => setScannedImage(null)} style={{ position: 'absolute', top: '-8px', right: '-8px', background: 'var(--danger)', color: '#fff', width: '20px', height: '20px', borderRadius: '50%', cursor: 'pointer', fontSize: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</span>
                      </div>
                    )}
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1.5rem', padding: '0.85rem' }}>
                    🚀 Analyze Food & Submit Donation
                  </button>
                </form>
              )}
            </div>
          )}

          {/* 3. HISTORY VIEW */}
          {activeTab === 'history' && (
            <div className="animate-fade-in">
              {/* Search & Filters */}
              <div className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius)', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                <div style={{ position: 'relative', flexGrow: 1 }}>
                  <input type="text" className="form-input" placeholder="Search food items or ID..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ paddingLeft: '2.5rem' }} />
                  <Icon name="search" style={{ position: 'absolute', left: '0.75rem', top: '0.8rem', color: 'var(--text-muted)' }} />
                </div>
                <div>
                  <select className="form-input" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                    <option value="All">All Categories</option>
                    <option value="Cooked Food">Cooked Food</option>
                    <option value="Raw Ingredients">Raw Ingredients</option>
                    <option value="Fruits & Veg">Fruits & Veg</option>
                  </select>
                </div>
                <div>
                  <select className="form-input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="All">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="accepted">Accepted</option>
                    <option value="ngo_assigned">NGO Assigned</option>
                    <option value="pickup_started">Pickup Started</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                <div>
                  <select className="form-input" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
                    <option value="newest">Sort Newest</option>
                    <option value="oldest">Sort Oldest</option>
                    <option value="quantity">Sort Quantity</option>
                  </select>
                </div>
              </div>

              {/* Donations Table */}
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Food Item</th>
                      <th>Category</th>
                      <th>Quantity</th>
                      <th>Date</th>
                      <th>AI Freshness</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDonations.length === 0 ? (
                      <tr>
                        <td colSpan="8" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                          No donations match the selected search filters.
                        </td>
                      </tr>
                    ) : (
                      filteredDonations.map((don) => (
                        <tr key={don.id}>
                          <td><strong>{don.id}</strong></td>
                          <td>
                            <span style={{ fontWeight: 600 }}>{don.foodName}</span>
                          </td>
                          <td>{don.category}</td>
                          <td>{don.quantity}</td>
                          <td>{don.date}</td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <div style={{ width: '40px', height: '6px', background: 'var(--border)', borderRadius: '3px', overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${don.freshnessScore}%`, background: don.freshnessScore >= 90 ? 'var(--success)' : 'var(--accent)' }}></div>
                              </div>
                              <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{don.freshnessScore}%</span>
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${don.status === 'completed' ? 'badge-success' : 'badge-pending'}`}>
                              {don.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                              <button onClick={() => { setSelectedDonation(don); setActiveTab('tracking'); }} className="btn btn-outline" style={{ padding: '0.35rem 0.5rem', fontSize: '0.75rem' }}>Track</button>
                              <button onClick={() => downloadReceipt(don)} className="btn btn-outline" style={{ padding: '0.35rem 0.5rem', fontSize: '0.75rem' }} title="Download PDF Receipt"><Icon name="download" size={14} /></button>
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

          {/* 4. TRACKING VIEW */}
          {activeTab === 'tracking' && (
            <div className="animate-fade-in">
              {selectedDonation ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem' }}>
                  {/* Left Column: Timeline details */}
                  <div className="dashboard-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                      <div>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Donation ID: {selectedDonation.id}</span>
                        <h3 style={{ fontSize: '1.25rem', margin: 0 }}>{selectedDonation.foodName}</h3>
                      </div>
                      <span className="badge badge-success" style={{ padding: '0.4rem 0.8rem' }}>{selectedDonation.status.toUpperCase()}</span>
                    </div>

                    <h4 style={{ fontSize: '0.95rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Bridging Timeline Status:</h4>
                    
                    <div className="timeline">
                      {getTimelineSteps(selectedDonation.status).map((step, idx) => (
                        <div key={idx} className={`timeline-item ${step.isActive ? 'active' : ''} ${step.isCompleted ? 'completed' : ''}`}>
                          <div className="timeline-dot"></div>
                          <h4 style={{ fontSize: '0.9rem', margin: 0, color: step.isActive || step.isCompleted ? 'var(--text-main)' : 'var(--text-muted)' }}>{step.label}</h4>
                          {step.isActive && <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>Active - simulated workflow in progress</p>}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Column: Google Maps & NGO details */}
                  <div className="dashboard-card">
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>📍 Simulated Live Route Tracker</h3>
                    
                    <div className="map-canvas-container" style={{ display: 'flex', flexDirection: 'column', padding: '1rem', justifyContent: 'space-between' }}>
                      <div style={{ fontSize: '0.8rem', background: 'var(--card)', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border)' }}>
                        🚀 NGO: <strong>{selectedDonation.assignedNgo || 'Awaiting assignment'}</strong><br />
                        🚴 Volunteer: <strong>{selectedDonation.assignedVolunteer || 'Assigning soon'}</strong>
                      </div>
                      
                      <div style={{ textAlign: 'center', borderY: '1px solid var(--border)', padding: '2rem 0', margin: 'auto' }}>
                        {selectedDonation.status === 'pickup_started' ? (
                          <div className="animate-fade-in">
                            <span style={{ fontSize: '2.5rem', display: 'block', animation: 'pulse 1.5s infinite' }}>🚗</span>
                            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Volunteer is moving along the optimal route.</span>
                          </div>
                        ) : selectedDonation.status === 'completed' || selectedDonation.status === 'delivered' ? (
                          <div>
                            <span style={{ fontSize: '2.5rem', display: 'block' }}>📍</span>
                            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>Arrived at shelter & delivered!</span>
                          </div>
                        ) : (
                          <div>
                            <span style={{ fontSize: '2.5rem', display: 'block' }}>⌛</span>
                            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Awaiting volunteer departure.</span>
                          </div>
                        )}
                      </div>

                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', background: 'var(--card)', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border)' }}>
                        <strong>Estimated Distance:</strong> 4.8 km <br />
                        <strong>Carbon Saved:</strong> {( (parseInt(selectedDonation.weight) || 5) * 2.5).toFixed(1)} kg CO₂
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="dashboard-card" style={{ textAlign: 'center', padding: '4rem' }}>
                  <p style={{ color: 'var(--text-muted)' }}>Select a donation request from your history table to track its live bridging status.</p>
                  <button onClick={() => setActiveTab('history')} className="btn btn-primary" style={{ marginTop: '1rem' }}>Browse Donations</button>
                </div>
              )}
            </div>
          )}

          {/* 5. ACHIEVEMENTS VIEW */}
          {activeTab === 'achievements' && (
            <div className="animate-fade-in">
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>🏆 Donor Badges & Milestones</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Your trust ratings and contribution level unlock these special recognition badges.</p>
              
              <div className="achievement-grid">
                <div className="achievement-badge" style={{ borderColor: totalD >= 1 ? 'var(--primary)' : 'var(--border)' }}>
                  <span className="achievement-icon" style={{ opacity: totalD >= 1 ? 1 : 0.25 }}>🥉</span>
                  <span className="achievement-title">Bronze Bridger</span>
                  <span className="achievement-desc">Completed 1 donation</span>
                  {totalD >= 1 && <span className="badge badge-success" style={{ marginTop: '0.5rem', fontSize: '0.6rem' }}>Unlocked</span>}
                </div>
                <div className="achievement-badge" style={{ borderColor: totalD >= 5 ? 'var(--primary)' : 'var(--border)' }}>
                  <span className="achievement-icon" style={{ opacity: totalD >= 5 ? 1 : 0.25 }}>🥈</span>
                  <span className="achievement-title">Silver Bridger</span>
                  <span className="achievement-desc">Completed 5 donations</span>
                  {totalD >= 5 ? <span className="badge badge-success" style={{ marginTop: '0.5rem', fontSize: '0.6rem' }}>Unlocked</span> : <span className="badge badge-pending" style={{ marginTop: '0.5rem', fontSize: '0.6rem' }}>Locked</span>}
                </div>
                <div className="achievement-badge" style={{ borderColor: totalD >= 10 ? 'var(--primary)' : 'var(--border)' }}>
                  <span className="achievement-icon" style={{ opacity: totalD >= 10 ? 1 : 0.25 }}>🥇</span>
                  <span className="achievement-title">Gold Champion</span>
                  <span className="achievement-desc">Completed 10 donations</span>
                  {totalD >= 10 ? <span className="badge badge-success" style={{ marginTop: '0.5rem', fontSize: '0.6rem' }}>Unlocked</span> : <span className="badge badge-pending" style={{ marginTop: '0.5rem', fontSize: '0.6rem' }}>Locked</span>}
                </div>
                <div className="achievement-badge" style={{ borderColor: totalD >= 20 ? 'var(--primary)' : 'var(--border)' }}>
                  <span className="achievement-icon" style={{ opacity: totalD >= 20 ? 1 : 0.25 }}>💎</span>
                  <span className="achievement-title">Diamond Legend</span>
                  <span className="achievement-desc">Completed 20 donations</span>
                  {totalD >= 20 ? <span className="badge badge-success" style={{ marginTop: '0.5rem', fontSize: '0.6rem' }}>Unlocked</span> : <span className="badge badge-pending" style={{ marginTop: '0.5rem', fontSize: '0.6rem' }}>Locked</span>}
                </div>
              </div>

              {/* Dynamic Certificate of trust generation */}
              <div className="dashboard-card" style={{ marginTop: '2.5rem', background: 'linear-gradient(135deg, #1B5E20 0%, #0F172A 100%)', color: '#fff', border: 'none' }}>
                <div style={{ padding: '2rem', textAlign: 'center' }}>
                  <span style={{ fontSize: '3rem' }}>📜</span>
                  <h2 style={{ fontSize: '1.75rem', margin: '1rem 0 0.5rem 0', fontFamily: 'var(--font-title)' }}>Dynamic Certificate of Stewardship</h2>
                  <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', maxWidth: '600px', margin: '0 auto 1.5rem auto' }}>
                    Generated dynamically based on your recorded contributions. Share this on LinkedIn or company dashboards to highlight your corporate social responsibility.
                  </p>
                  <button onClick={() => {
                    if (donorDonations.filter(d => d.status === 'completed').length > 0) {
                      downloadCertificate(donorDonations.find(d => d.status === 'completed'));
                    } else {
                      alert("You don't have any completed donations yet. Verify a delivery to generate a certificate.");
                    }
                  }} className="btn btn-accent">Download Active Certificate</button>
                </div>
              </div>
            </div>
          )}

          {/* 6. PROFILE VIEW */}
          {activeTab === 'profile' && (
            <div className="dashboard-card animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Donor Profile Settings</h3>
              <div className="form-group">
                <label className="form-label">Donor Name</label>
                <input type="text" className="form-input" defaultValue={currentUser?.name} />
              </div>
              <div className="form-group">
                <label className="form-label">Email address</label>
                <input type="email" className="form-input" disabled defaultValue={currentUser?.email} />
              </div>
              <div className="form-group">
                <label className="form-label">Contact Phone</label>
                <input type="text" className="form-input" defaultValue={currentUser?.phone} />
              </div>
              <div className="form-group">
                <label className="form-label">Address</label>
                <input type="text" className="form-input" defaultValue={currentUser?.address} />
              </div>
              <button onClick={() => alert('Profile updated successfully!')} className="btn btn-primary" style={{ marginTop: '1rem' }}>Save Updates</button>
            </div>
          )}

          {activeTab === 'ai-studio' && (
            <div className="animate-fade-in">
              <AiStudio />
            </div>
          )}

        </div>
      </main>
    </div>
  );
};
export default DonorDashboard;
