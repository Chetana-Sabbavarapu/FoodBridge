import React, { createContext, useState, useEffect, useContext } from 'react';

const AppContext = createContext();

const initialDonations = [
  { id: 'DON-001', donorName: 'Sheraton Grand', foodName: 'Cooked Rice & Dal', category: 'Cooked Food', quantity: '15 kg', weight: '15 kg', qualityGrade: 'A', freshnessScore: 92, status: 'pending', priorityScore: 85, pickupAddress: 'MG Road, Bangalore', peopleServed: 40, location: { lat: 12.975, lng: 77.601, label: 'Sheraton Grand' }, date: new Date().toISOString().split('T')[0] },
  { id: 'DON-002', donorName: 'Fresh Farms', foodName: 'Overripe Bananas', category: 'Fruits & Veg', quantity: '5 crates', weight: '25 kg', qualityGrade: 'C', freshnessScore: 54, status: 'pending', priorityScore: 40, pickupAddress: 'Bellandur, Bangalore', peopleServed: 50, location: { lat: 12.930, lng: 77.678, label: 'Fresh Farms' }, date: new Date().toISOString().split('T')[0] },
  { id: 'DON-003', donorName: 'Tech Park Cafe', foodName: 'Sandwiches & Salads', category: 'Cooked Food', quantity: '30 portions', weight: '10 kg', qualityGrade: 'B', freshnessScore: 78, status: 'pending', priorityScore: 65, pickupAddress: 'Whitefield, Bangalore', peopleServed: 30, location: { lat: 12.966, lng: 77.712, label: 'Tech Park Cafe' }, date: new Date().toISOString().split('T')[0] }
];

const initialNgos = [
  { id: 'NGO-1', name: 'Feed India Foundation', email: 'feedindia@ngo.org', phone: '+91 98765 43210', address: 'Indiranagar, Bangalore', trustScore: 95, volunteersCount: 8, verified: true, logo: '🏢' },
  { id: 'NGO-2', name: 'Helping Hands', email: 'helpinghands@ngo.org', phone: '+91 98765 43211', address: 'Koramangala, Bangalore', trustScore: 88, volunteersCount: 5, verified: true, logo: '🤝' },
  { id: 'NGO-3', name: 'Robin Hood Army', email: 'robinhood@ngo.org', phone: '+91 98765 43212', address: 'Whitefield, Bangalore', trustScore: 92, volunteersCount: 12, verified: false, logo: '🛡️' }
];

const initialDonors = [
  { id: 'DON-U1', name: 'Sheraton Grand', email: 'sheraton@donor.org', phone: '+91 98765 11111', address: 'MG Road, Bangalore', trustScore: 94, donationsCount: 5 },
  { id: 'DON-U2', name: 'Tech Park Cafe', email: 'techcafe@donor.org', phone: '+91 98765 22222', address: 'Whitefield, Bangalore', trustScore: 86, donationsCount: 3 },
  { id: 'DON-U3', name: 'Fresh Farms', email: 'freshfarms@donor.org', phone: '+91 98765 33333', address: 'Bellandur, Bangalore', trustScore: 89, donationsCount: 4 }
];

const initialHungerAreas = [
  { id: 'HA-001', name: 'Slum Settlement near Hebbal Flyover', population: 250, severity: 'High', location: { lat: 13.038, lng: 77.597 } },
  { id: 'HA-002', name: 'Construction Site Migrant Camp, Outer Ring Road', population: 150, severity: 'Medium', location: { lat: 12.962, lng: 77.688 } },
  { id: 'HA-003', name: 'Railway Station Shelter Home', population: 80, severity: 'Medium', location: { lat: 12.978, lng: 77.569 } }
];

export const AppProvider = ({ children }) => {
  const [theme, setTheme] = useState('light');
  const [userRole, setUserRole] = useState(null); // 'donor' | 'ngo' | 'admin' | null
  const [currentUser, setCurrentUser] = useState(null);
  
  // Registration Simulators
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [passwordResetPending, setPasswordResetPending] = useState(false);
  
  // App States
  const [donations, setDonations] = useState(() => {
    const saved = localStorage.getItem('foodbridge_donations');
    return saved ? JSON.parse(saved) : initialDonations;
  });
  const [ngos, setNgos] = useState(() => {
    const saved = localStorage.getItem('foodbridge_ngos');
    return saved ? JSON.parse(saved) : initialNgos;
  });
  const [donors, setDonors] = useState(() => {
    const saved = localStorage.getItem('foodbridge_donors');
    return saved ? JSON.parse(saved) : initialDonors;
  });
  const [hungerAreas] = useState(initialHungerAreas);
  const [notifications, setNotifications] = useState([
    { id: 1, message: 'New fresh food donation submitted by Sheraton Grand!', type: 'success', time: '2 mins ago', unread: true },
    { id: 2, message: 'System alert: High demand forecast in Hebbal slum area.', type: 'warning', time: '1 hour ago', unread: true },
    { id: 3, message: 'Emergency: Excess food donation available at Tech Park.', type: 'info', time: '3 hours ago', unread: false }
  ]);
  
  // Active Navigation Simulators for NGO dashboard
  const [activeTrackingDonation, setActiveTrackingDonation] = useState(null);
  const [vehicleLocation, setVehicleLocation] = useState(null);
  const [simulationStep, setSimulationStep] = useState(0);
  
  // Toast notifications
  const [toasts, setToasts] = useState([]);
  
  // Sync Dark/Light theme class
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('foodbridge_donations', JSON.stringify(donations));
  }, [donations]);

  useEffect(() => {
    localStorage.setItem('foodbridge_ngos', JSON.stringify(ngos));
  }, [ngos]);

  useEffect(() => {
    localStorage.setItem('foodbridge_donors', JSON.stringify(donors));
  }, [donors]);

  // Simulate Map vehicle movement when donation status changes to 'pickup_started'
  useEffect(() => {
    let timer;
    if (activeTrackingDonation && activeTrackingDonation.status === 'pickup_started') {
      // Simulate route movement (coordinates from donor to NGO/HungerArea)
      const donorLoc = activeTrackingDonation.location;
      const destinationLoc = { lat: 12.9716, lng: 77.5946 }; // Simulated central shelter
      
      const steps = [
        { lat: donorLoc.lat, lng: donorLoc.lng, text: 'Departing from Donor Location' },
        { lat: donorLoc.lat - 0.005, lng: donorLoc.lng + 0.005, text: 'En route: Main Highway' },
        { lat: donorLoc.lat - 0.01, lng: donorLoc.lng + 0.01, text: 'Approaching Traffic Junction' },
        { lat: destinationLoc.lat + 0.005, lng: destinationLoc.lng - 0.005, text: 'Food Picked Up, Heading to Shelter' },
        { lat: destinationLoc.lat, lng: destinationLoc.lng, text: 'Arrived at Destination Shelter' }
      ];

      setVehicleLocation(steps[0]);
      setSimulationStep(0);
      
      timer = setInterval(() => {
        setSimulationStep((prev) => {
          const next = prev + 1;
          if (next >= steps.length) {
            clearInterval(timer);
            // Auto progress status to delivered
            updateDonationStatus(activeTrackingDonation.id, 'delivered');
            showToast('Delivery arrived at destination shelter!', 'success');
            return prev;
          }
          setVehicleLocation(steps[next]);
          showToast(`Volunteer Navigation: ${steps[next].text}`, 'info');
          return next;
        });
      }, 5000);
    }
    return () => clearInterval(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTrackingDonation?.status]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const addNotification = (message, type = 'success') => {
    setNotifications((prev) => [
      { id: Date.now(), message, type, time: 'Just now', unread: true },
      ...prev
    ]);
    showToast(message, type);
  };

  // Auth Functions
  const login = async (email, password) => {
    // Admin login shortcut
    if (email === 'admin@foodbridge.org' && password === 'admin123') {
      setUserRole('admin');
      setCurrentUser({ id: 'ADM-001', name: 'Super Admin', email: 'admin@foodbridge.org' });
      addNotification('Super Admin logged in successfully', 'success');
      return { success: true, role: 'admin' };
    }
    
    try {
      const response = await fetch('http://localhost:8085/api/v1/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });
      
      if (response.ok) {
        const result = await response.json();
        localStorage.setItem('accessToken', result.accessToken);
        localStorage.setItem('refreshToken', result.refreshToken);
        
        const rawRole = (result.role || '').replace('ROLE_', '').toLowerCase();

        const loggedInUser = {
          id: result.userId,
          name: result.name || (rawRole === 'donor' ? 'Donor User' : 'NGO Representative'),
          email: result.username,
        };

        setUserRole(rawRole);
        setCurrentUser(loggedInUser);

        // Ensure newly registered user is cached in local React state arrays to avoid UI list bugs
        if (rawRole === 'donor' && !donors.some(d => d.email === email)) {
          setDonors(prev => [...prev, { ...loggedInUser, trustScore: 90, donationsCount: 0 }]);
        } else if (rawRole === 'ngo' && !ngos.some(n => n.email === email)) {
          setNgos(prev => [...prev, { ...loggedInUser, trustScore: 90, volunteersCount: 3, verified: true }]);
        }

        addNotification(`Welcome back, ${loggedInUser.name}!`, 'success');
        return { success: true, role: rawRole };
      } else {
        const err = await response.json();
        return { success: false, error: err.error || 'Invalid credentials.' };
      }
    } catch (e) {
      console.warn('Spring Boot backend offline. Running simulated login fallback.', e);
      const matchDonor = donors.find(d => d.email === email);
      if (matchDonor) {
        setUserRole('donor');
        setCurrentUser(matchDonor);
        addNotification(`Welcome back, ${matchDonor.name}!`, 'success');
        return { success: true, role: 'donor' };
      }
      const matchNgo = ngos.find(n => n.email === email);
      if (matchNgo) {
        setUserRole('ngo');
        setCurrentUser(matchNgo);
        addNotification(`NGO Portal active for ${matchNgo.name}`, 'success');
        return { success: true, role: 'ngo' };
      }
      return { success: false, error: 'Database connection refused. Start your Spring Boot backend.' };
    }
  };

  const logout = () => {
    setUserRole(null);
    setCurrentUser(null);
    setActiveTrackingDonation(null);
    showToast('Logged out successfully', 'info');
  };

  const registerDonor = async (data) => {
    try {
      const response = await fetch(`http://localhost:8085/api/v1/auth/register?name=${encodeURIComponent(data.name)}&email=${encodeURIComponent(data.email)}&password=${encodeURIComponent(data.password)}&phone=${encodeURIComponent(data.phone)}&role=donor`, {
        method: 'POST'
      });
      
      if (!response.ok) {
        const result = await response.json();
        showToast(result.error || 'Registration failed.', 'danger');
        return false;
      }
      
      showToast('Registration completed successfully. Please sign in.', 'success');
      return true;
    } catch (e) {
      console.warn('Spring Boot backend offline. Running simulated register fallback.', e);
      if (!donors.some(d => d.email === data.email)) {
        setDonors(prev => [...prev, { id: `DON-U${prev.length + 1}`, name: data.name, email: data.email, phone: data.phone, address: data.address, trustScore: 85, donationsCount: 0 }]);
      }
      showToast('Registration completed successfully (Simulation Mode). Please sign in.', 'success');
      return true;
    }
  };

  const registerNgo = async (data) => {
    try {
      const response = await fetch(`http://localhost:8085/api/v1/auth/register?name=${encodeURIComponent(data.name)}&email=${encodeURIComponent(data.email)}&password=${encodeURIComponent(data.password)}&phone=${encodeURIComponent(data.phone)}&role=ngo`, {
        method: 'POST'
      });
      
      if (!response.ok) {
        const result = await response.json();
        showToast(result.error || 'Registration failed.', 'danger');
        return false;
      }
      
      showToast('Registration completed successfully. Please sign in.', 'success');
      return true;
    } catch (e) {
      console.warn('Spring Boot backend offline. Running simulated register fallback.', e);
      if (!ngos.some(n => n.email === data.email)) {
        setNgos(prev => [...prev, { id: `NGO-${prev.length + 1}`, name: data.name, email: data.email, phone: data.phone, address: data.address, trustScore: 85, volunteersCount: 0, verified: true, logo: '🏢' }]);
      }
      showToast('Registration completed successfully (Simulation Mode). Please sign in.', 'success');
      return true;
    }
  };

  // Donation Submission
  const addDonation = (data) => {
    // Generate AI metrics mock
    const freshnessScore = Math.floor(Math.random() * 20) + 80; // 80 - 99
    let qualityGrade = 'B';
    if (freshnessScore >= 95) qualityGrade = 'A++';
    else if (freshnessScore >= 90) qualityGrade = 'A';
    else if (freshnessScore >= 85) qualityGrade = 'B+';
    
    // Priority score calculated from expiry hours and distance (simulated)
    const priorityScore = Math.floor(Math.random() * 30) + 70; // 70-99
    
    const newDonation = {
      id: `DON-00${donations.length + 1}`,
      donorName: currentUser?.name || 'Anonymous Donor',
      foodName: data.foodName,
      category: data.category,
      quantity: data.quantity,
      weight: data.weight || '5 kg',
      peopleServed: parseInt(data.peopleServed) || 10,
      preparedTime: data.preparedTime || new Date().toISOString(),
      expiryTime: data.expiryTime,
      pickupAddress: data.pickupAddress || currentUser?.address,
      location: data.location || { lat: 12.9716, lng: 77.5946, label: 'Donor location' },
      specialInstructions: data.specialInstructions,
      status: 'pending',
      assignedNgo: null,
      assignedVolunteer: null,
      deliveryProof: null,
      date: new Date().toISOString().split('T')[0],
      freshnessScore,
      qualityGrade,
      priorityScore
    };

    setDonations((prev) => [newDonation, ...prev]);
    
    // Increment donor count
    if (currentUser) {
      setDonors(prev => prev.map(d => d.id === currentUser.id ? { ...d, donationsCount: d.donationsCount + 1 } : d));
    }
    
    addNotification(`New donation submitted: ${newDonation.foodName}. AI scored Freshness: ${freshnessScore}%`, 'success');
    return newDonation;
  };

  // Update Donation Status Flow
  const updateDonationStatus = (id, status) => {
    setDonations((prev) => prev.map((d) => {
      if (d.id === id) {
        const updated = { ...d, status };
        if (activeTrackingDonation && activeTrackingDonation.id === id) {
          setActiveTrackingDonation(updated);
        }
        return updated;
      }
      return d;
    }));
  };

  const acceptDonation = (donationId, ngoName) => {
    setDonations((prev) => prev.map((d) => {
      if (d.id === donationId) {
        const updated = {
          ...d,
          status: 'accepted',
          assignedNgo: ngoName
        };
        setActiveTrackingDonation(updated);
        return updated;
      }
      return d;
    }));
    addNotification(`Donation ${donationId} accepted by ${ngoName}!`, 'info');
  };

  const rejectDonation = (donationId) => {
    setDonations((prev) => prev.map((d) => {
      if (d.id === donationId) {
        return { ...d, status: 'rejected' };
      }
      return d;
    }));
    addNotification(`Donation request ${donationId} declined.`, 'warning');
  };

  const updateDonationFreshness = (donationId, score, grade) => {
    setDonations((prev) => prev.map((d) => {
      if (d.id === donationId) {
        return { ...d, freshnessScore: score, qualityGrade: grade };
      }
      return d;
    }));
    addNotification(`Donation ${donationId} AI Freshness report updated: Score ${score}%, Grade ${grade}`, 'success');
  };

  const assignVolunteerToDonation = (donationId, volunteerName) => {
    setDonations((prev) => prev.map((d) => {
      if (d.id === donationId) {
        const updated = {
          ...d,
          status: 'ngo_assigned',
          assignedVolunteer: volunteerName
        };
        if (activeTrackingDonation && activeTrackingDonation.id === donationId) {
          setActiveTrackingDonation(updated);
        }
        return updated;
      }
      return d;
    }));
    addNotification(`Volunteer ${volunteerName} assigned to donation ${donationId}.`, 'info');
  };

  const startPickupProcess = (donationId) => {
    updateDonationStatus(donationId, 'pickup_started');
    addNotification(`Volunteer has started the pickup route for ${donationId}!`, 'info');
  };

  const completePickupProcess = (donationId) => {
    updateDonationStatus(donationId, 'collected');
    addNotification(`Food has been collected from donor location.`, 'success');
  };

  const completeDelivery = (donationId, proofUrl) => {
    setDonations((prev) => prev.map((d) => {
      if (d.id === donationId) {
        const updated = {
          ...d,
          status: 'completed',
          deliveryProof: proofUrl || 'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&q=80&w=400'
        };
        if (activeTrackingDonation && activeTrackingDonation.id === donationId) {
          setActiveTrackingDonation(updated);
        }
        return updated;
      }
      return d;
    }));
    addNotification(`Food donation ${donationId} delivered to beneficiaries! Certificate generated.`, 'success');
  };

  const verifyNgo = (ngoId) => {
    setNgos(prev => prev.map(n => n.id === ngoId ? { ...n, verified: true } : n));
    addNotification(`NGO ${ngoId} is verified by Administrator.`, 'success');
  };

  return (
    <AppContext.Provider value={{
      theme,
      toggleTheme,
      userRole,
      setUserRole,
      currentUser,
      setCurrentUser,
      donations,
      ngos,
      donors,
      hungerAreas,
      notifications,
      toasts,
      showToast,
      addNotification,
      login,
      logout,
      registerDonor,
      registerNgo,
      addDonation,
      acceptDonation,
      rejectDonation,
      updateDonationFreshness,
      assignVolunteerToDonation,
      startPickupProcess,
      completePickupProcess,
      completeDelivery,
      verifyNgo,
      activeTrackingDonation,
      setActiveTrackingDonation,
      vehicleLocation,
      simulationStep,
      registrationSuccess,
      setRegistrationSuccess,
      passwordResetPending,
      setPasswordResetPending
    }}>
      {children}
    </AppContext.Provider>
  );
};

// eslint-disable-next-line react/only-export-components
export const useApp = () => useContext(AppContext);
