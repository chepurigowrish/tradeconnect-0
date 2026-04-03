import { useState } from 'react';
import { auth, googleProvider } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup } from 'firebase/auth';

export default function Landing({ onLogin }) {
    const [role, setRole] = useState(null); // 'exporter' | 'importer'
    const [mode, setMode] = useState('login'); // 'login' | 'register'
    const [formData, setFormData] = useState({
        name: '', mobile: '', email: '', password: '', company: '', license: '', pincode: '', state: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleAuth = async () => {
        try {
            if (mode === 'login') {
                const userCredential = await signInWithEmailAndPassword(auth, formData.email, formData.password);
                const uid = userCredential.user.uid;
                
                const res = await fetch(`http://127.0.0.1:5000/api/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ role, uid })
                });
                const data = await res.json();
                if (data.success) {
                    onLogin(data.user);
                } else {
                    alert(data.message || 'Server profile sync failed');
                }
            } else {
                const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
                const uid = userCredential.user.uid;

                const res = await fetch(`http://127.0.0.1:5000/api/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ role, uid, ...formData })
                });
                const data = await res.json();
                if (data.success) {
                    onLogin(data.user);
                } else {
                    alert(data.message || 'Server profile creation failed');
                }
            }
        } catch (err) {
            console.error(err);
            alert(err.message || 'Authentication failed');
        }
    };

    const handleGoogleAuth = async () => {
        try {
            const result = await signInWithPopup(auth, googleProvider);
            const user = result.user;
            const uid = user.uid;
            
            // First try to login
            let res = await fetch(`http://127.0.0.1:5000/api/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role, uid })
            });
            let data = await res.json();
            
            if (data.success) {
                onLogin(data.user);
            } else {
                // If login fails (user doesn't exist), register them automatically
                res = await fetch(`http://127.0.0.1:5000/api/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ role, uid, name: user.displayName, email: user.email, company: 'Google Auth User', license: '', state: '', pincode: '', mobile: '' })
                });
                data = await res.json();
                if (data.success) {
                    onLogin(data.user);
                } else {
                    alert(data.message || 'Server Google registration failed');
                }
            }
        } catch (err) {
            console.error(err);
            alert(err.message || 'Google Auth failed');
        }
    };

    return (
        <div className="landing page active">
            <div className="landing-hero">
                <h1>⚓ Trade<span>Connect</span></h1>
                <p>🌊 &nbsp; THE GLOBAL IMPORT · EXPORT MARKETPLACE &nbsp; 🌊</p>
            </div>

            <div className="role-cards">
                <div className={`role-card ${role === 'exporter' ? 'selected' : ''}`} onClick={() => setRole('exporter')}>
                    <div className="role-icon">🏭</div>
                    <h2>I am an Exporter</h2>
                    <p>Connect with importers worldwide and grow your business globally</p>
                </div>
                <div className={`role-card ${role === 'importer' ? 'selected' : ''}`} onClick={() => setRole('importer')}>
                    <div className="role-icon">📦</div>
                    <h2>I am an Importer</h2>
                    <p>Source quality products from verified exporters around the world</p>
                </div>
            </div>

            {role === 'exporter' && (
                <div className="form-container show">
                    <div className="form-title">
                        🏭 &nbsp; Exporter {mode === 'login' ? 'Login' : 'Registration'}
                    </div>
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '1rem' }}>
                        <button className={`nav-btn ${mode === 'login' ? 'active' : ''}`} onClick={() => setMode('login')}>Login</button>
                        <button className={`nav-btn ${mode === 'register' ? 'active' : ''}`} onClick={() => setMode('register')}>Register</button>
                    </div>

                    <div className="form-grid">
                        {mode === 'login' ? (
                            <>
                                <div className="form-group full">
                                    <label>Email Address</label>
                                    <input type="email" name="email" placeholder="yourname@gmail.com" onChange={handleChange} />
                                </div>
                                <div className="form-group full">
                                    <label>Password</label>
                                    <input type="password" name="password" placeholder="Enter your password" onChange={handleChange} />
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="form-group">
                                    <label>Full Name</label>
                                    <input type="text" name="name" placeholder="Your full name" onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label>Mobile Number</label>
                                    <input type="tel" name="mobile" placeholder="10-digit mobile number" onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label>Email Address</label>
                                    <input type="email" name="email" placeholder="yourname@gmail.com" onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label>Password</label>
                                    <input type="password" name="password" placeholder="Create a password" onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label>Company Name</label>
                                    <input type="text" name="company" placeholder="Your company name" onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label>License Number</label>
                                    <input type="text" name="license" placeholder="IEC/GST Number" onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label>Pincode</label>
                                    <input type="text" name="pincode" placeholder="6-digit pincode" onChange={handleChange} />
                                </div>
                                <div className="form-group full">
                                    <label>State</label>
                                    <select name="state" onChange={handleChange}>
                                        <option value="">Select State</option>
                                        <option>Andhra Pradesh</option><option>Gujarat</option>
                                        <option>Karnataka</option><option>Kerala</option>
                                        <option>Maharashtra</option><option>Punjab</option>
                                        <option>Rajasthan</option><option>Tamil Nadu</option>
                                        <option>Telangana</option><option>Uttar Pradesh</option>
                                        <option>West Bengal</option><option>Delhi</option>
                                    </select>
                                </div>
                            </>
                        )}
                    </div>
                    <button className="btn-gold" onClick={handleAuth}>
                        🚢 {mode === 'login' ? 'Login as Exporter' : 'Register as Exporter'}
                    </button>
                    <button className="btn-gold" style={{marginTop: '10px', background: '#db4437', color: 'white', border: 'none'}} onClick={handleGoogleAuth}>
                        🌐 Sign in with Google
                    </button>
                </div>
            )}

            {role === 'importer' && (
                <div className="form-container show">
                    <div className="form-title">
                        📦 &nbsp; Importer {mode === 'login' ? 'Login' : 'Registration'}
                    </div>
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '1rem' }}>
                        <button className={`nav-btn ${mode === 'login' ? 'active' : ''}`} onClick={() => setMode('login')}>Login</button>
                        <button className={`nav-btn ${mode === 'register' ? 'active' : ''}`} onClick={() => setMode('register')}>Register</button>
                    </div>

                    <div className="form-grid">
                        {mode === 'login' ? (
                            <>
                                <div className="form-group full">
                                    <label>Email Address</label>
                                    <input type="email" name="email" placeholder="yourname@gmail.com" onChange={handleChange} />
                                </div>
                                <div className="form-group full">
                                    <label>Password</label>
                                    <input type="password" name="password" placeholder="Enter your password" onChange={handleChange} />
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="form-group">
                                    <label>Full Name</label>
                                    <input type="text" name="name" placeholder="Your full name" onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label>Mobile Number</label>
                                    <input type="tel" name="mobile" placeholder="10-digit mobile number" onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label>Email Address</label>
                                    <input type="email" name="email" placeholder="yourname@gmail.com" onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label>Password</label>
                                    <input type="password" name="password" placeholder="Create a password" onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label>Company Name</label>
                                    <input type="text" name="company" placeholder="Your company name" onChange={handleChange} />
                                </div>
                                <div className="form-group full">
                                    <label>License Number</label>
                                    <input type="text" name="license" placeholder="IEC/GST License Number" onChange={handleChange} />
                                </div>
                            </>
                        )}
                    </div>
                    <button className="btn-gold" onClick={handleAuth}>
                        📦 {mode === 'login' ? 'Login as Importer' : 'Register as Importer'}
                    </button>
                    <button className="btn-gold" style={{marginTop: '10px', background: '#db4437', color: 'white', border: 'none'}} onClick={handleGoogleAuth}>
                        🌐 Sign in with Google
                    </button>
                </div>
            )}
        </div>
    );
}
