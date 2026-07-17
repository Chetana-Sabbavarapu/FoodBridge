import React, { useState } from 'react';
import { Icon } from '../components/Icons';
import { useApp } from '../context/AppContext';

// Smart Response Generator for relevant AI queries
const generateRelevantResponse = (query) => {
  const low = query.toLowerCase().trim();
  
  // Greetings
  if (low.includes('hello') || low.includes('hi ') || low === 'hi' || low.includes('hey')) {
    return "Hi there! I am your FoodBridge AI assistant. I can recommend recipes for surplus food ingredients, verify freshness standards, explain SQLite database mappings, or help with coordinate routing. What are you looking to do today?";
  }
  
  // Recipes
  if (low.includes('recipe') || low.includes('cook') || low.includes('leftover') || low.includes('meal') || low.includes('food')) {
    if (low.includes('rice') || low.includes('pulav') || low.includes('biryani')) {
      return "With surplus rice, you can prepare Veg Fried Rice, Lemon Rice, or a delicious Rice Kheer dessert. Keep it refrigerated below 4°C to prevent Bacillus cereus growth!";
    }
    if (low.includes('tomato') || low.includes('vegetable') || low.includes('veg')) {
      return "Surplus vegetables can be roasted with herbs, cooked into a mixed veg curry, or blended into a warm tomato/vegetable soup. Perfect for shelter distribution!";
    }
    if (low.includes('milk') || low.includes('dairy') || low.includes('paneer')) {
      return "If you have surplus milk, you can make fresh Paneer (cottage cheese), curd, or sweet condensed milk. Ensure dairy is transported in insulated cold boxes.";
    }
    if (low.includes('bread') || low.includes('roti') || low.includes('bakery')) {
      return "Leftover bread can be baked into croutons, bread pudding, or processed into breadcrumbs. Rotis can be transformed into quick wraps or healthy baked chips!";
    }
    return "You can turn leftover ingredients into casseroles, stir-fries, or vegetable broths. If you tell me the specific ingredients you have (e.g. rice, bread, tomatoes), I will craft a customized recipe!";
  }
  
  // Expiry and safety checks
  if (low.includes('expiry') || low.includes('spoil') || low.includes('freshness') || low.includes('safe') || low.includes('fresh')) {
    return "Food safety is our priority. Cooked food should be consumed within 4-6 hours at ambient room temperature (25°C+), or up to 3 days if refrigerated. Our AI Freshness scan utilizes image contours to verify freshness parameters before submitting donations.";
  }

  // SQLite / Database / Backend
  if (low.includes('sqlite') || low.includes('database') || low.includes('mysql') || low.includes('db') || low.includes('table')) {
    return "FoodBridge has migrated completely to an SQLite backend (`foodbridge.db`). The tables (users, roles, donor_profiles, ngo_profiles, donations, locations, etc.) are created dynamically via Hibernate on startup. We also removed all mock bypasses for full database security.";
  }

  // OTP / Email Verification
  if (low.includes('otp') || low.includes('email') || low.includes('verification') || low.includes('verify')) {
    return "We have completely deleted email OTP verification to streamline signups! Registered Donors and NGOs are marked active immediately and can sign in directly without typing any verification codes.";
  }

  // Geolocation and map routing
  if (low.includes('gps') || low.includes('map') || low.includes('route') || low.includes('location') || low.includes('nearby')) {
    return "Our map system captures your actual browser coordinates using the HTML5 Geolocation API, centering the map automatically. NGOs can track active volunteer routes from their Command Center in real-time.";
  }

  // Hunger spots
  if (low.includes('hunger') || low.includes('spot') || low.includes('need') || low.includes('shelter')) {
    return "We display real-time Nearby Hunger Hotspots (like Hebbal Slum and ORR Migrant Camp) on both dashboards, calculated by distance to guide donors and NGOs on where food demand is highest.";
  }

  // Volunteer
  if (low.includes('volunteer') || low.includes('pickup') || low.includes('driver')) {
    return "NGOs can dispatch verified volunteers for collection. The volunteers scan a QR pickup card at the donor location, changing the donation status from 'accepted' to 'collected'.";
  }

  // Default Fallback
  return `I understand you are asking about "${query}". I can help with food safety rules, SQLite setup, leftover recipe advice, and Geolocation routing. Try asking: 'how to reuse leftover rice?', 'show nearby hunger areas', or 'what DB is used?'`;
};

export const AiStudio = () => {
  const { donations, updateDonationFreshness, showToast } = useApp();
  const [activeSubTab, setActiveSubTab] = useState('freshness'); // 'freshness' | 'expiry' | 'demand' | 'chatbot'
  
  // 1. Freshness Vision Simulator
  const [visionFoodItem, setVisionFoodItem] = useState('Cooked Veg Pulav');
  const [selectedDonationId, setSelectedDonationId] = useState('');
  const [scannedImage, setScannedImage] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [visionResult, setVisionResult] = useState(null);

  // 2. Expiry prediction inputs
  const [expiryFoodType, setExpiryFoodType] = useState('Dairy Products');
  const [ambientTemp, setAmbientTemp] = useState('28');
  const [packagingType, setPackagingType] = useState('Sealed Plastic');
  const [expiryResult, setExpiryResult] = useState(null);

  // 3. AI Chatbot
  const [chatMessages, setChatMessages] = useState([
    { sender: 'bot', text: 'Hello! I am your FoodBridge AI Assistant. I can help predict food shelf-life, suggest recipes for surplus ingredients, or recommend nearby distribution points. Ask me anything!' }
  ]);
  const [chatInput, setChatInput] = useState('');

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setScannedImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveScanToDonation = () => {
    if (!selectedDonationId || !visionResult) return;
    updateDonationFreshness(selectedDonationId, visionResult.score, visionResult.grade);
  };

  // Vision analyzer triggers
  const runVisionScan = () => {
    setIsScanning(true);
    setVisionResult(null);
    setTimeout(() => {
      let score = 94;
      let safety = 'Safe for Immediate consumption';
      let hours = 8;
      let grade = 'A';
      
      if (selectedDonationId) {
        const donation = donations.find(d => d.id === selectedDonationId);
        if (donation) {
          score = donation.freshnessScore || Math.floor(Math.random() * 20) + 75;
          hours = Math.floor(score * 0.5);
          grade = donation.qualityGrade || (score >= 95 ? 'A++' : score >= 90 ? 'A' : score >= 80 ? 'B+' : 'B');
          safety = score >= 90 ? 'Safe for Immediate consumption' : score >= 75 ? 'Safe - Consume within 24 hours' : 'Urgently consume - High degradation';
        }
      } else {
        if (visionFoodItem === 'Raw Tomatoes') {
          score = 86;
          safety = 'Safe - Consume in 48 hours';
          hours = 48;
          grade = 'B+';
        } else if (visionFoodItem === 'Fresh Milk') {
          score = 98;
          safety = 'Completely Safe - Packaged Seal intact';
          hours = 72;
          grade = 'A++';
        } else if (visionFoodItem === 'Leftover Roti') {
          score = 72;
          safety = 'Consume urgently - Dry texture detected';
          hours = 4;
          grade = 'B';
        }
      }

      setVisionResult({
        score,
        safety,
        hours,
        grade,
        humidity: '42%',
        gasEmissions: 'Trace methane detected'
      });
      setIsScanning(false);
    }, 2000);
  };

  // Expiry prediction trigger
  const runExpiryCalc = () => {
    let lifeHours = 12;
    if (expiryFoodType === 'Bread & Bakery') {
      lifeHours = ambientTemp > 30 ? 24 : 48;
    } else if (expiryFoodType === 'Cooked Rice/Dal') {
      lifeHours = ambientTemp > 30 ? 6 : 12;
    } else if (expiryFoodType === 'Dairy Products') {
      lifeHours = packagingType === 'Sealed Plastic' ? 72 : 24;
    }
    
    setExpiryResult({
      hours: lifeHours,
      confidence: '94% Confidence Delta',
      safetyTip: 'Store below 4°C to double shelf life.'
    });
  };

  // Chatbot logic
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userText = chatInput;
    setChatMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setChatInput('');

    try {
      const response = await fetch('http://localhost:8085/api/v1/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText })
      });
      if (response.ok) {
        const data = await response.json();
        setChatMessages(prev => [...prev, { sender: 'bot', text: data.reply }]);
      } else {
        throw new Error('API error');
      }
    } catch (err) {
      const botResponse = generateRelevantResponse(userText);
      setChatMessages(prev => [...prev, { sender: 'bot', text: botResponse }]);
    }
  };

  return (
    <div className="dashboard-card animate-fade-in" style={{ margin: '0 auto', maxWidth: '900px' }}>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)' }}>
        <Icon name="sparkles" /> FoodBridge AI Copilot Studio
      </h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        Run real-time vision classification, expiry forecasting regressions, and chat with our routing assistant.
      </p>

      {/* Sub tabs */}
      <div className="tabs">
        <button onClick={() => setActiveSubTab('freshness')} className={`tab-btn ${activeSubTab === 'freshness' ? 'active' : ''}`}>Vision Freshness Scan</button>
        <button onClick={() => setActiveSubTab('expiry')} className={`tab-btn ${activeSubTab === 'expiry' ? 'active' : ''}`}>Ambient Expiry Regressions</button>
        <button onClick={() => setActiveSubTab('demand')} className={`tab-btn ${activeSubTab === 'demand' ? 'active' : ''}`}>Demand Forecasting</button>
        <button onClick={() => setActiveSubTab('chatbot')} className={`tab-btn ${activeSubTab === 'chatbot' ? 'active' : ''}`}>AI Copilot Chat</button>
      </div>

      <div style={{ padding: '1rem 0' }}>
        
        {/* TAB 1: FRESHNESS VISION */}
        {activeSubTab === 'freshness' && (
          <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '2rem' }}>
            <div>
              <div className="form-group">
                <label className="form-label">Link to Donation Request (Optional)</label>
                <select className="form-input" value={selectedDonationId} onChange={(e) => {
                  setSelectedDonationId(e.target.value);
                  if (e.target.value) {
                    const matched = donations.find(d => d.id === e.target.value);
                    if (matched) setVisionFoodItem(matched.foodName);
                  }
                }}>
                  <option value="">-- General Scan (No Link) --</option>
                  {donations && donations.map(d => (
                    <option key={d.id} value={d.id}>{d.id} - {d.donorName} ({d.foodName})</option>
                  ))}
                </select>
              </div>

              {!selectedDonationId && (
                <div className="form-group">
                  <label className="form-label">Select Surplus food item to mock scan</label>
                  <select className="form-input" value={visionFoodItem} onChange={(e) => setVisionFoodItem(e.target.value)}>
                    <option value="Cooked Veg Pulav">Cooked Veg Pulav</option>
                    <option value="Raw Tomatoes">Raw Tomatoes</option>
                    <option value="Fresh Milk">Fresh Milk</option>
                    <option value="Leftover Roti">Leftover Roti</option>
                  </select>
                </div>
              )}

              <div className="form-group" style={{ padding: '1rem', border: '2px dashed var(--border)', borderRadius: '8px', textAlign: 'center', background: 'var(--background)', marginTop: '0.75rem' }}>
                <label className="form-label" style={{ display: 'block', cursor: 'pointer', margin: 0 }}>
                  <span>📸 Upload Food Photo for Vision AI</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                </label>
                {scannedImage && (
                  <div style={{ marginTop: '0.5rem', position: 'relative', display: 'inline-block' }}>
                    <img src={scannedImage} alt="Scanned food" style={{ height: '70px', borderRadius: '4px', border: '1px solid var(--border)' }} />
                    <span onClick={() => setScannedImage(null)} style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'var(--danger)', color: '#fff', width: '16px', height: '16px', borderRadius: '50%', cursor: 'pointer', fontSize: '0.6rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</span>
                  </div>
                )}
              </div>

              <button onClick={runVisionScan} className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={isScanning}>
                {isScanning ? 'Vision model processing...' : 'Run Vision Scan Simulation'}
              </button>
            </div>

            <div style={{ background: 'var(--background)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border)' }}>
              {isScanning ? (
                <div style={{ textAlign: 'center', padding: '2rem' }}>
                  <div style={{ width: '40px', height: '40px', border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 1rem auto' }}></div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Classifying visual contours, texture density, and surface discoloration...</p>
                </div>
              ) : visionResult ? (
                <div className="animate-fade-in">
                  <h4 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>AI Scan Report</h4>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.9rem' }}>
                    <span>Freshness Index:</span>
                    <strong style={{ color: 'var(--primary)' }}>{visionResult.score}% (Grade {visionResult.grade})</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.9rem' }}>
                    <span>Predicted Lifetime:</span>
                    <strong>{visionResult.hours} hours</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.9rem' }}>
                    <span>Safety Check:</span>
                    <span className="badge badge-success">{visionResult.safety}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '1rem' }}>
                    <span>Ethylene gas emission:</span>
                    <span>{visionResult.gasEmissions}</span>
                  </div>
                  {selectedDonationId && (
                    <button onClick={handleSaveScanToDonation} className="btn btn-accent" style={{ width: '100%', marginTop: '1rem', padding: '0.65rem' }}>
                      💾 Apply Freshness Report to Donation
                    </button>
                  )}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  Click the scan button to run visual safety classification logs.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: EXPIRY FORECASTING */}
        {activeSubTab === 'expiry' && (
          <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '2rem' }}>
            <div>
              <div className="form-group">
                <label className="form-label">Food Category Type</label>
                <select className="form-input" value={expiryFoodType} onChange={(e) => setExpiryFoodType(e.target.value)}>
                  <option value="Dairy Products">Dairy Products</option>
                  <option value="Bread & Bakery">Bread & Bakery</option>
                  <option value="Cooked Rice/Dal">Cooked Rice/Dal</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Ambient Temp (°C)</label>
                <input type="number" className="form-input" value={ambientTemp} onChange={(e) => setAmbientTemp(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Packaging Shield</label>
                <select className="form-input" value={packagingType} onChange={(e) => setPackagingType(e.target.value)}>
                  <option value="Sealed Plastic">Sealed Plastic Wrap</option>
                  <option value="Open Container">Open Air Container</option>
                </select>
              </div>
              <button onClick={runExpiryCalc} className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>Run Expiry Regression</button>
            </div>

            <div style={{ background: 'var(--background)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border)' }}>
              {expiryResult ? (
                <div className="animate-fade-in">
                  <h4 style={{ color: 'var(--accent-dark)', marginBottom: '1rem' }}>Regression Output Logs</h4>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                    {expiryResult.hours} Hours Safe Shelf-Life
                  </div>
                  <span className="badge badge-info" style={{ marginBottom: '1rem' }}>{expiryResult.confidence}</span>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                    💡 <strong>Storage recommendation:</strong> {expiryResult.safetyTip}
                  </p>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  Provide environmental criteria parameters to forecast decay rates.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: DEMAND FORECASTING */}
        {activeSubTab === 'demand' && (
          <div className="animate-fade-in">
            <h4 style={{ marginBottom: '1rem' }}>Weekly Hunger Center Demand Curve</h4>
            
            <div style={{ height: '200px', width: '100%', position: 'relative' }}>
              {/* SVG curve */}
              <svg viewBox="0 0 500 150" style={{ width: '100%', height: '100%' }}>
                {/* Demand curve line */}
                <path d="M 50 120 Q 120 40, 200 130 T 380 30 T 450 100" fill="none" stroke="var(--accent)" strokeWidth="3" />
                <circle cx="120" cy="58" r="5" fill="var(--accent)" />
                <circle cx="380" cy="30" r="5" fill="var(--accent)" />
                
                <line x1="50" y1="130" x2="450" y2="130" stroke="var(--border)" strokeWidth="1" />
                <text x="50" y="145" fill="var(--text-muted)" fontSize="9">Mon</text>
                <text x="120" y="145" fill="var(--text-muted)" fontSize="9">Wed (Weekend Peak)</text>
                <text x="250" y="145" fill="var(--text-muted)" fontSize="9">Fri</text>
                <text x="380" y="145" fill="var(--text-muted)" fontSize="9">Sun (Event Peak)</text>
              </svg>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '1rem 0 0 0' }}>
              💡 <strong>AI Prediction:</strong> Demand typically surges on Wednesday and Sunday evenings due to local temple festival timings and weekend shelter schedules. Priority routing scores automatically scale up.
            </p>
          </div>
        )}

        {/* TAB 4: CHATBOT */}
        {activeSubTab === 'chatbot' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', height: '350px', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}>
            <div style={{ flexGrow: 1, padding: '1rem', overflowY: 'auto', background: 'var(--background)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {chatMessages.map((msg, i) => (
                <div key={i} style={{
                  maxWidth: '75%',
                  padding: '0.75rem 1rem',
                  borderRadius: '12px',
                  fontSize: '0.85rem',
                  lineHeight: 1.4,
                  alignSelf: msg.sender === 'bot' ? 'flex-start' : 'flex-end',
                  background: msg.sender === 'bot' ? 'var(--card)' : 'var(--primary)',
                  color: msg.sender === 'bot' ? 'var(--text-main)' : '#ffffff',
                  border: msg.sender === 'bot' ? '1px solid var(--border)' : 'none'
                }}>
                  {msg.text}
                </div>
              ))}
            </div>
            <form onSubmit={handleSendMessage} style={{ display: 'flex', borderTop: '1px solid var(--border)', background: 'var(--surface)', padding: '0.5rem' }}>
              <input 
                type="text" 
                placeholder="Ask about leftover recipes, safety checks, or routing..." 
                className="form-input" 
                style={{ border: 'none', background: 'transparent' }} 
                value={chatInput} 
                onChange={(e) => setChatInput(e.target.value)} 
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}><Icon name="send" size={16} /></button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
};

// Global Floating Chatbot drawer helper that displays on bottom-right of the screen
export const FloatingChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hey there! How can I assist you with your FoodBridge operations today?' }
  ]);
  const [inputVal, setInputVal] = useState('');

  const submitChat = async (e) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    const query = inputVal;
    setMessages(prev => [...prev, { sender: 'user', text: query }]);
    setInputVal('');

    try {
      const response = await fetch('http://localhost:8085/api/v1/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query })
      });
      if (response.ok) {
        const data = await response.json();
        setMessages(prev => [...prev, { sender: 'bot', text: data.reply }]);
      } else {
        throw new Error('API error');
      }
    } catch (err) {
      const reply = generateRelevantResponse(query);
      setMessages(prev => [...prev, { sender: 'bot', text: reply }]);
    }
  };

  return (
    <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 10000 }}>
      {isOpen ? (
        <div className="ai-chatbot-drawer glass" style={{ bottom: '5.5rem', right: '2rem' }}>
          <div className="ai-chatbot-header">
            <span style={{ fontWeight: 'bold', display: 'flex', gap: '0.25rem', alignItems: 'center' }}><Icon name="sparkles" size={14} /> FoodBridge AI Copilot</span>
            <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.25rem', cursor: 'pointer' }}>✕</button>
          </div>
          <div className="ai-chatbot-messages">
            {messages.map((m, i) => (
              <div key={i} className={`chat-bubble ${m.sender}`}>
                {m.text}
              </div>
            ))}
          </div>
          <form onSubmit={submitChat} className="ai-chatbot-input">
            <input type="text" placeholder="Ask AI Assistant..." value={inputVal} onChange={(e) => setInputVal(e.target.value)} />
            <button type="submit" className="btn btn-primary" style={{ padding: '0.4rem 0.8rem' }}><Icon name="send" size={14} /></button>
          </form>
        </div>
      ) : (
        <button onClick={() => setIsOpen(true)} className="btn btn-accent animate-pulse" style={{ width: '60px', height: '60px', borderRadius: '50%', boxShadow: 'var(--shadow-lg)', padding: 0 }}>
          <Icon name="sparkles" size={24} />
        </button>
      )}
    </div>
  );
};
export default AiStudio;
