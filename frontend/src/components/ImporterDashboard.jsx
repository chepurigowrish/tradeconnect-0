import { useState, useEffect } from 'react';

export default function ImporterDashboard({ user }) {
    const [step, setStep] = useState(1);
    const [country, setCountry] = useState(null);
    const [category, setCategory] = useState(null);
    const [exporters, setExporters] = useState([]);
    const [selectedExporter, setSelectedExporter] = useState(null);

    const [activeTab, setActiveTab] = useState('browse');
    const [myRequests, setMyRequests] = useState([]);

    useEffect(() => {
        if (activeTab === 'requests') {
            fetchMyRequests();
        } else if (category && activeTab === 'browse') {
            fetchExporters();
        }
    }, [category, activeTab]);

    const fetchExporters = async () => {
        try {
            const res = await fetch(`http://localhost:5000/api/exporters?category=${category}`);
            setExporters(await res.json());
        } catch (e) {
            console.error('Failed to fetch exporters', e);
        }
    };

    const fetchMyRequests = async () => {
        try {
            const res = await fetch(`http://localhost:5000/api/import_requests/importer/${user.id}`);
            setMyRequests(await res.json());
        } catch (e) {
            console.error('Failed to fetch requests', e);
        }
    };

    const openRequestModal = (exporter) => {
        setSelectedExporter(exporter);
    };

    const closeRequestModal = () => {
        setSelectedExporter(null);
    };

    const handleSendRequest = async (e) => {
        e.preventDefault();
        const product = e.target.product.value;
        const qty = e.target.qty.value;
        try {
            await fetch('http://localhost:5000/api/import_request', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    importerId: user.id,
                    exporterId: selectedExporter.id,
                    importerName: user.name,
                    product,
                    qty
                })
            });
            alert('Import Request sent successfully!');
            closeRequestModal();
        } catch (e) {
            alert('Failed to send request');
        }
    };

    return (
        <div>
            <div className="nav-links" style={{ justifyContent: 'center', marginTop: '70px', display: 'flex' }}>
                <button className={`nav-btn ${activeTab === 'browse' ? 'active' : ''}`} onClick={() => setActiveTab('browse')}>Browse Exporters</button>
                <button className={`nav-btn ${activeTab === 'requests' ? 'active' : ''}`} onClick={() => setActiveTab('requests')}>My Requests</button>
            </div>

            <div className="dashboard">
                {activeTab === 'browse' && (
                    <div className="dash-content">

                        {step === 1 && (
                            <div>
                                <div className="section-title">Select Country to Import From</div>
                                <div className="section-sub">Choose a region to find verified exporters</div>
                                <div className="cat-grid" style={{ maxWidth: '600px' }}>
                                    {['India', 'Canada', 'USA', 'Australia'].map(c => (
                                        <div key={c} className="cat-card" onClick={() => { setCountry(c); setStep(2); }}>
                                            <div className="icon">🌍</div>
                                            <h3>{c}</h3>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {step === 2 && (
                            <div>
                                <button className="btn-outline btn-sm" onClick={() => setStep(1)} style={{ marginBottom: '1rem' }}>&larr; Back to Countries</button>
                                <div className="section-title">What to Import?</div>
                                <div className="section-sub">Select a product category from {country}</div>
                                <div className="cat-grid" style={{ maxWidth: '500px' }}>
                                    <div className="cat-card" onClick={() => { setCategory('agriculture'); setStep(3); }}>
                                        <div className="icon">🌾</div>
                                        <h3>Agriculture Goods</h3>
                                    </div>
                                    <div className="cat-card" onClick={() => { setCategory('manufacture'); setStep(3); }}>
                                        <div className="icon">🏭</div>
                                        <h3>Manufacture Goods</h3>
                                    </div>
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div>
                                <button className="btn-outline btn-sm" onClick={() => setStep(2)} style={{ marginBottom: '1rem' }}>&larr; Back to Categories</button>
                                <div className="section-title">Verified Exporters</div>
                                <div className="section-sub">Found {exporters.length} exporters in {category}</div>

                                <div className="exporter-grid">
                                    {exporters.map(exp => (
                                        <div key={exp.id} className="exporter-card">
                                            <div className="exp-avatar">{exp.avatar}</div>
                                            <div className="exp-name">{exp.name}</div>
                                            <div className="exp-company">{exp.company}</div>
                                            <div className="exp-detail"><span>📍</span> {exp.state} | Rating: ⭐ {exp.rating}</div>
                                            <div className="exp-detail"><span>🏷️</span> {exp.speciality}</div>
                                            <button className="btn-gold btn-sm" style={{ width: '100%', marginTop: '1rem', padding: '10px' }} onClick={() => openRequestModal(exp)}>✉️ Send Import Request</button>
                                        </div>
                                    ))}
                                    {exporters.length === 0 && <p>No exporters found for this category.</p>}
                                </div>
                            </div>
                        )}

                    </div>
                )}

                {activeTab === 'requests' && (
                    <div className="dash-content">
                        <div className="section-title">My Import Requests</div>
                        <div className="section-sub">Track the status of your requests</div>
                        <div className="profile-card">
                            <table className="orders-table">
                                <thead>
                                    <tr>
                                        <th>Request ID</th>
                                        <th>Exporter ID</th>
                                        <th>Product</th>
                                        <th>Quantity</th>
                                        <th>Status</th>
                                        <th>Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {myRequests.map(req => (
                                        <tr key={req.id}>
                                            <td>#{req.id}</td>
                                            <td>{req.exporter_id}</td>
                                            <td>{req.product}</td>
                                            <td>{req.qty}</td>
                                            <td>
                                                <span className={`badge ${req.status === 'Accepted' ? 'badge-shipped' : req.status === 'Rejected' ? 'badge-confirmed' : 'badge-pending'}`}>
                                                    {req.status}
                                                </span>
                                            </td>
                                            <td>{req.date}</td>
                                        </tr>
                                    ))}
                                    {myRequests.length === 0 && <tr><td colSpan="6">No requests sent yet.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {selectedExporter && (
                <div className="modal-overlay show" style={{ display: 'flex' }}>
                    <div className="modal-box" style={{ maxWidth: '500px' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>✉️</div>
                        <h3>Send Import Request</h3>
                        <p>Requesting goods from <strong>{selectedExporter.name}</strong> ({selectedExporter.company})</p>

                        <form onSubmit={handleSendRequest} style={{ textAlign: 'left', marginTop: '1.5rem' }}>
                            <div className="form-group" style={{ marginBottom: '1rem' }}>
                                <label>Product Name</label>
                                <input type="text" name="product" placeholder="e.g. Basmati Rice" required />
                            </div>
                            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                <label>Quantity Required</label>
                                <input type="text" name="qty" placeholder="e.g. 500 tons" required />
                            </div>
                            <button type="submit" className="btn-gold" style={{ marginTop: '0' }}>Send Request</button>
                        </form>
                        <br />
                        <button className="modal-close" onClick={closeRequestModal}>Cancel</button>
                    </div>
                </div>
            )}
        </div>
    );
}
