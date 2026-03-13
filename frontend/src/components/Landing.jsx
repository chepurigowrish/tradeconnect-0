import { useState } from 'react';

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
            const endpoint = mode === 'login' ? 'login' : 'register';
            const res = await fetch(`/api/${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ role, ...formData })
            });
            const data = await res.json();
            if (data.success) {
                onLogin(data.user);
            } else {
                alert(data.message || 'Authentication failed');
            }
        } catch (err) {
            console.error(err);
            alert('Failed to connect to the backend server.');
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
                </div>
            )}
        </div>
    );
}
