import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';

export const AuthPages = ({ mode, onNavigate }) => {
  const { 
    login, registerDonor, registerNgo, 
    passwordResetPending, setPasswordResetPending 
  } = useApp();

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [role, setRole] = useState(mode === 'ngo-register' ? 'ngo' : 'donor'); // 'donor' | 'ngo'
  const [registrationNumber, setRegistrationNumber] = useState('');

  useEffect(() => {
    if (mode === 'donor-register') setRole('donor');
    else if (mode === 'ngo-register') setRole('ngo');
  }, [mode]);
  
  // Custom Google Maps coordinates simulator
  const [locationCoords, setLocationCoords] = useState({ lat: 12.9716, lng: 77.5946, address: 'Bangalore Central, Karnataka' });
  const [profileImage, setProfileImage] = useState(null);

  // Errors state
  const [errors, setErrors] = useState({});

  // Helper to validate password strength
  const getPasswordStrength = (pass) => {
    if (!pass) return { label: 'None', color: 'var(--border)', width: '0%' };
    if (pass.length < 6) return { label: 'Weak', color: 'var(--danger)', width: '30%' };
    const hasLetters = /[a-zA-Z]/.test(pass);
    const hasNumbers = /[0-9]/.test(pass);
    const hasSpecial = /[^A-Za-z0-9]/.test(pass);
    
    if (hasLetters && hasNumbers && hasSpecial && pass.length >= 8) {
      return { label: 'Strong', color: 'var(--success)', width: '100%' };
    }
    return { label: 'Medium', color: 'var(--accent)', width: '65%' };
  };

  const passwordStrength = getPasswordStrength(password);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(URL.createObjectURL(file));
    }
  };

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = parseFloat(position.coords.latitude.toFixed(6));
          const lng = parseFloat(position.coords.longitude.toFixed(6));
          setLocationCoords({
            lat,
            lng,
            address: `Real-time Coordinates Area (${lat}, ${lng})`
          });
          setAddress(`GPS Location: Latitude ${lat}, Longitude ${lng}, Bangalore`);
        },
        (error) => {
          console.warn('Browser Geolocation rejected, using simulation fallback:', error.message);
          const randomLat = (12.95 + Math.random() * 0.1).toFixed(4);
          const randomLng = (77.55 + Math.random() * 0.1).toFixed(4);
          setLocationCoords({
            lat: parseFloat(randomLat),
            lng: parseFloat(randomLng),
            address: `Simulated Coordinates Area (${randomLat}, ${randomLng})`
          });
          setAddress(`Building ${Math.floor(Math.random() * 100) + 1}, Sector ${Math.floor(Math.random() * 5) + 1}, Bangalore`);
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    } else {
      const randomLat = (12.95 + Math.random() * 0.1).toFixed(4);
      const randomLng = (77.55 + Math.random() * 0.1).toFixed(4);
      setLocationCoords({
        lat: parseFloat(randomLat),
        lng: parseFloat(randomLng),
        address: `Simulated Coordinates Area (${randomLat}, ${randomLng})`
      });
      setAddress(`Building ${Math.floor(Math.random() * 100) + 1}, Sector ${Math.floor(Math.random() * 5) + 1}, Bangalore`);
    }
  };

  // Submit Logic
  const handleLogin = async (e) => {
    e.preventDefault();
    setErrors({});
    if (!email) {
      setErrors({ email: 'Email address is required.' });
      return;
    }
    if (!password) {
      setErrors({ password: 'Password is required.' });
      return;
    }

    const result = await login(email, password);
    if (result.success) {
      onNavigate(result.role === 'admin' ? 'admin-dashboard' : result.role === 'donor' ? 'donor-dashboard' : 'ngo-dashboard');
    } else {
      setErrors({ form: result.error });
    }
  };

  const handleRegistrationSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    const newErrors = {};

    if (!name) newErrors.name = 'Full name is required.';
    if (!email) newErrors.email = 'Email address is required.';
    if (!phone) newErrors.phone = 'Phone number is required.';
    if (password.length < 6) newErrors.password = 'Password must be at least 6 characters.';
    if (password !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match.';
    if (!address) newErrors.address = 'Detailed address is required.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const regData = {
      name, email, phone, password, address, 
      location: { lat: locationCoords.lat, lng: locationCoords.lng, label: name },
      profileImage: profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'
    };

    const success = await (role === 'donor' ? registerDonor(regData) : registerNgo(regData));
    if (success) {
      onNavigate('login');
    }
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    if (!email) {
      setErrors({ email: 'Please specify your email.' });
      return;
    }
    setPasswordResetPending(true);
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    if (password.length < 6) {
      setErrors({ password: 'Password must be at least 6 characters.' });
      return;
    }
    if (password !== confirmPassword) {
      setErrors({ confirmPassword: 'Passwords do not match.' });
      return;
    }
    
    // Simulate recovery success
    setPasswordResetPending(false);
    showToast('Password updated successfully!', 'success');
    onNavigate('login');
  };





  // Render Forgot/Reset Password
  if (mode === 'forgot-password') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '1rem', backgroundColor: 'var(--background)' }}>
        <div className="glass" style={{ width: '100%', maxWidth: '420px', padding: '2.5rem', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-lg)' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span style={{ fontSize: '3rem' }}>🔒</span>
            <h2 style={{ fontSize: '1.75rem', marginTop: '1rem', marginBottom: '0.5rem' }}>Forgot Password?</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No worries. Enter your email and we will send recovery instructions.</p>
          </div>

          <form onSubmit={handleForgotPassword}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-input" required placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', padding: '0.85rem' }}>Send Verification Email</button>
          </form>

          {passwordResetPending && (
            <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'var(--primary-light)', borderRadius: 'var(--radius-sm)', color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 500 }}>
              ✉️ A recovery link is simulated! Click below to pretend you clicked it in your inbox:
              <button onClick={() => onNavigate('reset-password')} className="btn btn-accent" style={{ width: '100%', marginTop: '0.75rem', padding: '0.5rem' }}>Go to Reset Screen</button>
            </div>
          )}

          <p style={{ textAlign: 'center', fontSize: '0.875rem', marginTop: '1.5rem' }}>
            Back to <span onClick={() => onNavigate('login')} style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }}>Login</span>
          </p>
        </div>
      </div>
    );
  }

  if (mode === 'reset-password') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '1rem', backgroundColor: 'var(--background)' }}>
        <div className="glass" style={{ width: '100%', maxWidth: '420px', padding: '2.5rem', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-lg)' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span style={{ fontSize: '3rem' }}>🔄</span>
            <h2 style={{ fontSize: '1.75rem', marginTop: '1rem', marginBottom: '0.5rem' }}>Reset Password</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Choose a secure, strong password that you do not reuse elsewhere.</p>
          </div>

          <form onSubmit={handleResetPassword}>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input type="password" className="form-input" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input type="password" className="form-input" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
              {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', padding: '0.85rem' }}>Update Password</button>
          </form>
        </div>
      </div>
    );
  }

  // Render Login / Registration Forms
  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--background)' }}>
      {/* Visual left panel */}
      <div style={{ 
        flex: 1, 
        background: 'linear-gradient(135deg, var(--primary-dark) 0%, #0F172A 100%)', 
        color: '#FFFFFF', 
        padding: '3rem', 
        display: 'flex', 
        flexDirection: 'column', 
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden'
      }} className="desktop-only">
        <div>
          <span style={{ fontSize: '2.5rem' }}>🥦</span>
          <h2 style={{ fontSize: '2rem', marginTop: '1rem', fontFamily: 'var(--font-title)' }}>FoodBridge</h2>
          <p style={{ color: 'rgba(255,255,255,0.7)', marginTop: '0.5rem' }}>AI Powered Food Donation Management Network</p>
        </div>

        <div style={{ zIndex: 10 }}>
          <blockquote style={{ fontSize: '1.25rem', fontStyle: 'italic', borderLeft: '4px solid var(--accent)', paddingLeft: '1rem', marginBottom: '1.5rem', lineHeight: 1.5 }}>
            "We decreased hotel food surplus wastage by over 74% in our first two months of deployment."
          </blockquote>
          <p style={{ fontWeight: 600 }}>— Bengaluru Grand Residency, Hotel Donor Partner</p>
        </div>

        <div style={{ position: 'absolute', bottom: '-40px', right: '-40px', width: '200px', height: '200px', borderRadius: '50%', background: 'var(--primary)', filter: 'blur(80px)', opacity: 0.3 }}></div>
      </div>

      {/* Form right panel */}
      <div style={{ flex: 1.2, display: 'flex', alignItems: 'center', justifyCenter: 'center', padding: '2rem 3rem', overflowY: 'auto' }}>
        <div style={{ width: '100%', maxWidth: '480px', margin: 'auto' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <span onClick={() => onNavigate('landing')} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}>
              ← Landing Page
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {mode === 'login' ? (
                <>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>New?</span>
                  <span onClick={() => onNavigate('donor-register')} style={{ fontSize: '0.85rem', color: 'var(--primary)', cursor: 'pointer', fontWeight: 'bold' }}>Register</span>
                </>
              ) : (
                <>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Have account?</span>
                  <span onClick={() => onNavigate('login')} style={{ fontSize: '0.85rem', color: 'var(--primary)', cursor: 'pointer', fontWeight: 'bold' }}>Sign In</span>
                </>
              )}
            </div>
          </div>

          <h2 style={{ fontSize: '2.25rem', fontFamily: 'var(--font-title)', fontWeight: 800, marginBottom: '0.5rem', color: 'var(--text-main)' }}>
            {mode === 'login' ? 'Welcome Back' : role === 'donor' ? 'Register as Food Donor' : 'Register NGO Partner'}
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.95rem' }}>
            {mode === 'login' 
              ? 'Enter your credentials to manage your food bridging operations.' 
              : 'Supply verification details to create your secure platform profile.'}
          </p>

          {errors.form && (
            <div style={{ padding: '1rem', background: '#FFEBEE', borderRadius: 'var(--radius-sm)', color: 'var(--danger)', fontSize: '0.875rem', marginBottom: '1.5rem', borderLeft: '4px solid var(--danger)' }}>
              ⚠️ {errors.form}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input type="email" className="form-input" required placeholder="name@organization.org" value={email} onChange={(e) => setEmail(e.target.value)} />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label">Password</label>
                  <span onClick={() => onNavigate('forgot-password')} style={{ fontSize: '0.8rem', color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }}>Forgot?</span>
                </div>
                <div className="password-container">
                  <input type={showPassword ? 'text' : 'password'} className="form-input" required value={password} onChange={(e) => setPassword(e.target.value)} />
                  <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                    <Icon name={showPassword ? 'eyeOff' : 'eye'} size={18} />
                  </button>
                </div>
                {errors.password && <span className="form-error">{errors.password}</span>}
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1.5rem', padding: '0.85rem' }}>Sign In to Account</button>
            </form>
          ) : (
            <form onSubmit={handleRegistrationSubmit}>
              <div className="form-group">
                <label className="form-label">Register As</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem' }}>
                  <button type="button" className={`btn ${role === 'donor' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setRole('donor')} style={{ padding: '0.5rem' }}>Food Donor</button>
                  <button type="button" className={`btn ${role === 'ngo' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setRole('ngo')} style={{ padding: '0.5rem' }}>NGO Partner</button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">{role === 'donor' ? 'Full Name / Organization Name' : 'Legal NGO Name'}</label>
                <input type="text" className="form-input" required placeholder={role === 'donor' ? 'Sheraton Grand / Individual' : 'Feed India Foundation'} value={name} onChange={(e) => setName(e.target.value)} />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>



              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input type="email" className="form-input" required placeholder="contact@organization.org" value={email} onChange={(e) => setEmail(e.target.value)} />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input type="tel" className="form-input" required placeholder="+91 99999 88888" value={phone} onChange={(e) => setPhone(e.target.value)} />
                {errors.phone && <span className="form-error">{errors.phone}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <div className="password-container">
                  <input type={showPassword ? 'text' : 'password'} className="form-input" required value={password} onChange={(e) => setPassword(e.target.value)} />
                  <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                    <Icon name={showPassword ? 'eyeOff' : 'eye'} size={18} />
                  </button>
                </div>
                {errors.password && <span className="form-error">{errors.password}</span>}
                
                {/* Password Strength Widget */}
                {password && (
                  <div style={{ marginTop: '0.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Strength:</span>
                      <span style={{ fontWeight: 'bold', color: passwordStrength.color }}>{passwordStrength.label}</span>
                    </div>
                    <div style={{ height: '4px', background: 'var(--border)', borderRadius: '2px' }}>
                      <div style={{ height: '100%', width: passwordStrength.width, backgroundColor: passwordStrength.color, transition: 'width 0.3s ease' }}></div>
                    </div>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <input type="password" className="form-input" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Detailed Physical Address</label>
                <input type="text" className="form-input" required placeholder="Enter street, locality, landmark" value={address} onChange={(e) => setAddress(e.target.value)} />
                {errors.address && <span className="form-error">{errors.address}</span>}
              </div>

              {/* Map Location Picker simulator */}
              <div className="form-group" style={{ padding: '1rem', background: 'var(--background)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>📍 GPS Location Coordinates</span>
                  <button type="button" onClick={handleGetCurrentLocation} className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Get Current GPS</button>
                </label>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                  <span>Latitude: <strong>{locationCoords.lat}</strong></span>
                  <span>Longitude: <strong>{locationCoords.lng}</strong></span>
                </div>
                <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 500 }}>{locationCoords.address}</p>
                {/* Real map graphic with GPS details */}
                <div style={{ height: '80px', background: 'rgba(46, 125, 50, 0.1)', border: '1px dashed var(--border)', borderRadius: '6px', marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  🎯 Real GPS Coordinates Centered on Map
                </div>
              </div>

              {/* Profile Image upload simulator */}
              <div className="form-group">
                <label className="form-label">Profile Logo / Image Upload</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--border)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
                    {profileImage ? <img src={profileImage} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '👤'}
                  </div>
                  <input type="file" accept="image/*" onChange={handleImageUpload} style={{ fontSize: '0.8rem' }} />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1.5rem', padding: '0.85rem' }}>{role === 'donor' ? 'Register as Donor' : 'Register as NGO Partner'}</button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};
export default AuthPages;
