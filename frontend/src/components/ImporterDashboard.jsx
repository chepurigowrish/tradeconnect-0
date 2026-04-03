import { useState, useEffect } from 'react';
import Tariffs from './Tariffs';
import Resources from './Resources';

export default function ImporterDashboard({ user }) {
    const [step, setStep] = useState(1);
    const [country, setCountry] = useState(null);
    const [category, setCategory] = useState(null);
    const [exporters, setExporters] = useState([]);
    const [selectedExporter, setSelectedExporter] = useState(null);

    const [activeTab, setActiveTab] = useState('browse');
    const [myRequests, setMyRequests] = useState([]);
    const [myMeetings, setMyMeetings] = useState([]);
    const [schedulingRequest, setSchedulingRequest] = useState(null);

    useEffect(() => {
        if (activeTab === 'requests') {
            fetchMyRequests();
        } else if (category && activeTab === 'browse') {
            fetchExporters();
        } else if (activeTab === 'meetings') {
            fetchMyMeetings();
        }
    }, [category, activeTab]);

    const fetchExporters = async () => {
        try {
            const res = await fetch(`http://127.0.0.1:5000/api/exporters?category=${category}&t=${Date.now()}`);
            setExporters(await res.json());
        } catch (e) {
            console.error('Failed to fetch exporters', e);
        }
    };

    const fetchMyRequests = async () => {
        try {
            const res = await fetch(`http://127.0.0.1:5000/api/import_requests/importer/${user.id}?t=${Date.now()}`);
            setMyRequests(await res.json());
        } catch (e) {
            console.error('Failed to fetch requests', e);
        }
    };

    const fetchMyMeetings = async () => {
        try {
            const res = await fetch(`http://127.0.0.1:5000/api/meetings/importer/${user.id}?t=${Date.now()}`);
            setMyMeetings(await res.json());
        } catch (e) {
            console.error('Failed to fetch meetings', e);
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
        const qty = e.target.qty.value;
        try {
            await fetch('http://127.0.0.1:5000/api/import_request', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    importerId: user.id,
                    exporterId: selectedExporter.id,
                    importerName: user.name,
                    product: selectedExporter.product,
                    qty
                })
            });
            alert('Import Request sent successfully!');
            closeRequestModal();
        } catch (e) {
            alert('Failed to send request');
        }
    };

    const handleScheduleMeet = async (e) => {
        e.preventDefault();
        const date = e.target.date.value;
        const time = e.target.time.value;
        const notes = e.target.notes.value;
        try {
            const res = await fetch('http://127.0.0.1:5000/api/schedule_meet', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    requestId: schedulingRequest.id,
                    date,
                    time,
                    notes
                })
            });
            const data = await res.json();
            if (data.success) {
                alert('Meeting scheduled successfully!');
                setSchedulingRequest(null);
                setActiveTab('meetings');
                fetchMyMeetings();
            } else {
                alert(data.message || 'Failed to schedule meeting');
            }
        } catch (e) {
            alert('Failed to schedule meeting');
        }
    };

    return (
        <div>
            <div className="nav-links" style={{ justifyContent: 'center', marginTop: '70px', display: 'flex' }}>
                <button className={`nav-btn ${activeTab === 'browse' ? 'active' : ''}`} onClick={() => { setActiveTab('browse'); if (category) fetchExporters(); }}>Browse Exporters</button>
                <button className={`nav-btn ${activeTab === 'requests' ? 'active' : ''}`} onClick={() => { setActiveTab('requests'); fetchMyRequests(); }}>My Requests</button>
                <button className={`nav-btn ${activeTab === 'meetings' ? 'active' : ''}`} onClick={() => { setActiveTab('meetings'); fetchMyMeetings(); }}>📅 Meetings</button>
                <button className={`nav-btn ${activeTab === 'tariffs' ? 'active' : ''}`} onClick={() => setActiveTab('tariffs')}>Tariffs</button>
                <button className={`nav-btn ${activeTab === 'resources' ? 'active' : ''}`} onClick={() => setActiveTab('resources')}>📚 Resources</button>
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
                                        <th>Exporter</th>
                                        <th>Product</th>
                                        <th>Quantity</th>
                                        <th>Status</th>
                                        <th>Date</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {myRequests.map(req => (
                                        <tr key={req.id}>
                                            <td>#{req.id}</td>
                                            <td>{req.exporter_name || `Exporter #${req.exporter_id}`}</td>
                                            <td>{req.product}</td>
                                            <td>{req.qty}</td>
                                            <td>
                                                <span className={`badge ${req.status === 'Accepted' ? 'badge-shipped' : req.status === 'Rejected' ? 'badge-confirmed' : 'badge-pending'}`}>
                                                    {req.status}
                                                </span>
                                            </td>
                                            <td>{req.date}</td>
                                            <td>
                                                {req.status === 'Accepted' && (
                                                    <button
                                                        onClick={() => setSchedulingRequest(req)}
                                                        style={{ padding: '4px 10px', background: 'var(--gold)', color: '#000', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '12px', whiteSpace: 'nowrap' }}>
                                                        📅 Schedule Meet
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {myRequests.length === 0 && <tr><td colSpan="7">No requests sent yet.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'meetings' && (
                    <div className="dash-content">
                        <div className="section-title">📅 Scheduled Meetings</div>
                        <div className="section-sub">Your upcoming meetings with exporters</div>
                        <div className="profile-card">
                            {myMeetings.length === 0 ? (
                                <p style={{ textAlign: 'center', color: 'var(--text-dim)', padding: '2rem' }}>No meetings scheduled yet. Accept a request and schedule a meet!</p>
                            ) : (
                                myMeetings.map(meet => (
                                    <div key={meet.id} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,215,0,0.15)', borderRadius: '12px', padding: '1.5rem', marginBottom: '1rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                                            <div>
                                                <h3 style={{ color: 'var(--gold)', marginBottom: '0.3rem' }}>Meet with {meet.exporter_name}</h3>
                                                <p style={{ color: 'var(--text-dim)', margin: '0 0 0.5rem' }}>Product: <strong style={{ color: '#fff' }}>{meet.product}</strong></p>
                                                <p style={{ margin: '0' }}>📅 <strong>{meet.date}</strong> &nbsp; 🕐 <strong>{meet.time}</strong></p>
                                                {meet.notes && <p style={{ color: 'var(--text-dim)', marginTop: '0.5rem', fontStyle: 'italic' }}>"{meet.notes}"</p>}
                                            </div>
                                            <div style={{ background: 'rgba(255,215,0,0.08)', border: '1px solid rgba(255,215,0,0.3)', borderRadius: '10px', padding: '1rem', minWidth: '200px' }}>
                                                <div style={{ color: 'var(--gold)', fontWeight: '700', marginBottom: '0.5rem' }}>📞 Exporter Contact</div>
                                                <div style={{ fontSize: '0.9rem', marginBottom: '0.3rem' }}>📧 {meet.exporter_email}</div>
                                                <div style={{ fontSize: '0.9rem' }}>📱 {meet.exporter_phone}</div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'tariffs' && (
                    <div className="dash-content">
                        <Tariffs importerId={user.id} />
                    </div>
                )}

                {activeTab === 'resources' && (
                    <div className="dash-content">
                        <Resources />
                    </div>
                )}
            </div>

            {/* Send Import Request Modal */}
            {selectedExporter && (
                <div className="modal-overlay show" style={{ display: 'flex' }}>
                    <div className="modal-box" style={{ maxWidth: '500px' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>✉️</div>
                        <h3>Send Import Request</h3>
                        <p>Requesting goods from <strong>{selectedExporter.name}</strong> ({selectedExporter.company})</p>

                        <form onSubmit={handleSendRequest} style={{ textAlign: 'left', marginTop: '1.5rem' }}>
                            <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                                <label style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>Product</label>
                                <div style={{ padding: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', color: 'var(--gold)', fontWeight: '600' }}>
                                    {selectedExporter.product}
                                </div>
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

            {/* Schedule a Meet Modal */}
            {schedulingRequest && (
                <div className="modal-overlay show" style={{ display: 'flex' }}>
                    <div className="modal-box" style={{ maxWidth: '520px' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📅</div>
                        <h3>Schedule a Meeting</h3>
                        <p>Meeting with <strong>{schedulingRequest.exporter_name}</strong> regarding <strong style={{ color: 'var(--gold)' }}>{schedulingRequest.product}</strong></p>

                        <form onSubmit={handleScheduleMeet} style={{ textAlign: 'left', marginTop: '1.5rem' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                                <div className="form-group">
                                    <label>Date</label>
                                    <input type="date" name="date" required min={new Date().toISOString().split('T')[0]} />
                                </div>
                                <div className="form-group">
                                    <label>Time</label>
                                    <input type="time" name="time" required />
                                </div>
                            </div>
                            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                <label>Notes (optional)</label>
                                <input type="text" name="notes" placeholder="e.g. Discuss shipping terms" />
                            </div>
                            <button type="submit" className="btn-gold" style={{ marginTop: '0' }}>Confirm Meeting</button>
                        </form>
                        <br />
                        <button className="modal-close" onClick={() => setSchedulingRequest(null)}>Cancel</button>
                    </div>
                </div>
            )}
        </div>
    );
}
