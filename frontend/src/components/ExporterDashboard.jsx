import { useState, useEffect } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { Bar, Line, Pie } from 'react-chartjs-2';
import Tariffs from './Tariffs';
import Resources from './Resources';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
);

export default function ExporterDashboard({ user }) {
    const [activeTab, setActiveTab] = useState('home');
    const [selectedCat, setSelectedCat] = useState(null);
    const [selectedProduct, setSelectedProduct] = useState(null);

    // Data State
    const [orders, setOrders] = useState([]);
    const [stats, setStats] = useState(null);
    const [incomingRequests, setIncomingRequests] = useState([]);
    const [meetings, setMeetings] = useState([]);

    useEffect(() => {
        if (activeTab === 'profile') fetchOrders();
        if (activeTab === 'requests') fetchRequests();
        if (activeTab === 'stats') fetchStats();
        if (activeTab === 'meetings') fetchMeetings();
    }, [activeTab]);

    const fetchOrders = async () => {
        try {
            const res = await fetch(`http://127.0.0.1:5000/api/orders?t=${Date.now()}`);
            setOrders(await res.json());
        } catch (e) {
            console.error('Failed to fetch orders');
        }
    };

    const fetchStats = async () => {
        try {
            const res = await fetch(`http://127.0.0.1:5000/api/stats?t=${Date.now()}`);
            setStats(await res.json());
        } catch (e) {
            console.error('Failed to fetch stats');
        }
    };

    const fetchRequests = async () => {
        try {
            const res = await fetch(`http://127.0.0.1:5000/api/import_requests/exporter/${user.id}?t=${Date.now()}`);
            setIncomingRequests(await res.json());
        } catch (e) {
            console.error('Failed to fetch requests');
        }
    };

    const fetchMeetings = async () => {
        try {
            const res = await fetch(`http://127.0.0.1:5000/api/meetings/exporter/${user.id}?t=${Date.now()}`);
            setMeetings(await res.json());
        } catch (e) {
            console.error('Failed to fetch meetings');
        }
    };

    const handleRequestAction = async (reqId, status) => {
        try {
            await fetch(`http://127.0.0.1:5000/api/import_request/${reqId}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            fetchRequests(); // Refresh the list
        } catch (e) {
            alert('Failed to update request status');
        }
    };

    const handleSubmitOrder = async (e) => {
        e.preventDefault();
        const qty = e.target.qty.value;
        try {
            await fetch('http://127.0.0.1:5000/api/submit_order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ product: selectedProduct, qty, exporterId: user.id })
            });
            alert(`Order for ${selectedProduct} submitted successfully!`);
            setSelectedProduct(null);
        } catch (e) {
            alert('Order submission failed');
        }
    };

    return (
        <div>
            <div className="nav-links" style={{ justifyContent: 'center', marginTop: '70px', display: 'flex' }}>
                <button className={`nav-btn ${activeTab === 'home' ? 'active' : ''}`} onClick={() => setActiveTab('home')}>Home</button>
                <button className={`nav-btn ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => { setActiveTab('profile'); fetchOrders(); }}>Profile</button>
                <button className={`nav-btn ${activeTab === 'requests' ? 'active' : ''}`} onClick={() => { setActiveTab('requests'); fetchRequests(); }}>Incoming Requests</button>
                <button className={`nav-btn ${activeTab === 'meetings' ? 'active' : ''}`} onClick={() => { setActiveTab('meetings'); fetchMeetings(); }}>📅 Meetings</button>
                <button className={`nav-btn ${activeTab === 'tariffs' ? 'active' : ''}`} onClick={() => setActiveTab('tariffs')}>Tariffs</button>
                <button className={`nav-btn ${activeTab === 'stats' ? 'active' : ''}`} onClick={() => { setActiveTab('stats'); fetchStats(); }}>Statistics</button>
                <button className={`nav-btn ${activeTab === 'resources' ? 'active' : ''}`} onClick={() => setActiveTab('resources')}>📚 Resources</button>
            </div>

            <div className="dashboard">
                {activeTab === 'home' && (
                    <div className="dash-content">
                        <div className="section-title">Select Export Category</div>
                        <div className="section-sub">Choose the type of goods you want to export</div>

                        <div className="cat-grid" style={{ maxWidth: '500px' }}>
                            <div className={`cat-card ${selectedCat === 'agri' ? 'selected' : ''}`} onClick={() => { setSelectedCat('agri'); setSelectedProduct(null); }}>
                                <div className="icon">🌾</div>
                                <h3>Agriculture Goods</h3>
                                <p>Rice, Wheat, Spices & more</p>
                            </div>
                            <div className={`cat-card ${selectedCat === 'mfg' ? 'selected' : ''}`} onClick={() => { setSelectedCat('mfg'); setSelectedProduct(null); }}>
                                <div className="icon">🏭</div>
                                <h3>Manufacture Goods</h3>
                                <p>Soaps, Electronics & more</p>
                            </div>
                        </div>

                        <div className="gold-divider"></div>

                        {selectedCat === 'agri' && (
                            <div>
                                <div className="breadcrumb">Category <span className="breadcrumb-sep">/</span> <span>Agriculture Goods</span></div>
                                <div className="section-title" style={{ fontSize: '1.4rem' }}>Select Product</div>
                                <div className="cat-grid">
                                    {['Paddy', 'Wheat', 'Spices', 'Cotton', 'Sugarcane'].map(p => (
                                        <div key={p} className={`cat-card ${selectedProduct === p ? 'selected' : ''}`} onClick={() => setSelectedProduct(p)}>
                                            <h3>{p}</h3>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {selectedCat === 'mfg' && (
                            <div>
                                <div className="breadcrumb">Category <span className="breadcrumb-sep">/</span> <span>Manufacture Goods</span></div>
                                <div className="section-title" style={{ fontSize: '1.4rem' }}>Select Product</div>
                                <div className="cat-grid">
                                    {['Soaps', 'Pens', 'Mobiles', 'Batteries', 'Textiles'].map(p => (
                                        <div key={p} className={`cat-card ${selectedProduct === p ? 'selected' : ''}`} onClick={() => setSelectedProduct(p)}>
                                            <h3>{p}</h3>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {selectedProduct && (
                            <form className="order-form show" onSubmit={handleSubmitOrder}>
                                <h3>📦 Export Order — {selectedProduct}</h3>
                                <div className="form-group" style={{ marginBottom: '1rem' }}>
                                    <label>Quantity</label>
                                    <input type="text" name="qty" placeholder="e.g. 500 tons" required />
                                </div>

                                <div className="form-group" style={{ marginBottom: '1rem' }}>
                                    <label>Destination</label>
                                    <select name="destination" required>
                                        <option value="">Select Country</option>
                                        <option value="USA">USA</option>
                                        <option value="Canada">Canada</option>
                                        <option value="China">China</option>
                                        <option value="Australia">Australia</option>
                                    </select>
                                </div>

                                <button type="submit" className="btn-gold">Submit Export Order</button>
                            </form>
                        )}
                    </div>
                )}

                {activeTab === 'profile' && (
                    <div className="dash-content">
                        <div className="profile-card">
                            <div className="profile-avatar-section">
                                <div className="profile-avatar-big">{user.name ? user.name.substring(0, 2).toUpperCase() : 'EX'}</div>
                                <div>
                                    <h2 style={{ fontSize: '1.5rem', color: 'var(--gold)' }}>{user.name}</h2>
                                    <p style={{ color: 'var(--text-dim)' }}>{user.company || 'Company Name'} | {user.license}</p>
                                </div>
                            </div>

                            <h3 style={{ marginBottom: '1rem' }}>Your Orders</h3>
                            <table className="orders-table">
                                <thead>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Product</th>
                                        <th>Destination</th>
                                        <th>Quantity</th>
                                        <th>Status</th>
                                        <th>Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map(o => (
                                        <tr key={o.id}>
                                            <td>#{o.id}</td>
                                            <td>{o.product}</td>
                                            <td>{o.destination}</td>
                                            <td>{o.qty}</td>
                                            <td><span className={`badge badge-${o.status.toLowerCase()}`}>{o.status}</span></td>
                                            <td>{o.date}</td>
                                        </tr>
                                    ))}
                                    {orders.length === 0 && <tr><td colSpan="6">No orders found.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'requests' && (
                    <div className="dash-content">
                        <div className="section-title">Incoming Import Requests</div>
                        <div className="section-sub">Review and manage requests from importers</div>

                        <div className="profile-card">
                            <table className="orders-table">
                                <thead>
                                    <tr>
                                        <th>Req ID</th>
                                        <th>Importer Name</th>
                                        <th>Product</th>
                                        <th>Quantity</th>
                                        <th>Date</th>
                                        <th>Status / Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {incomingRequests.map(req => (
                                        <tr key={req.id}>
                                            <td>#{req.id}</td>
                                            <td>{req.importer_name}</td>
                                            <td>{req.product}</td>
                                            <td>{req.qty}</td>
                                            <td>{req.date}</td>
                                            <td>
                                                {req.status === 'Pending' ? (
                                                    <div style={{ display: 'flex', gap: '5px' }}>
                                                        <button
                                                            onClick={() => handleRequestAction(req.id, 'Accepted')}
                                                            style={{ padding: '4px 8px', background: 'var(--success)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>
                                                            Accept
                                                        </button>
                                                        <button
                                                            onClick={() => handleRequestAction(req.id, 'Rejected')}
                                                            style={{ padding: '4px 8px', background: 'var(--error)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>
                                                            Reject
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span className={`badge badge-${req.status.toLowerCase()}`}>{req.status}</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {incomingRequests.length === 0 && <tr><td colSpan="6">No incoming requests.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'stats' && stats && (
                    <div className="dash-content">
                        <div className="section-title">Global Trade Analytics (2020-2025)</div>
                        <div className="section-sub">Comprehensive overview of your export performance and metrics</div>

                        <div className="stats-cards-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                            <div className="profile-card" style={{ textAlign: 'center', padding: '1.5rem', borderTop: '4px solid var(--gold)' }}>
                                <h4 style={{ margin: '0 0 0.5rem', color: 'var(--text-dim)' }}>Total Exports</h4>
                                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--gold)' }}>$2.4M</div>
                            </div>
                            <div className="profile-card" style={{ textAlign: 'center', padding: '1.5rem', borderTop: '4px solid #3b82f6' }}>
                                <h4 style={{ margin: '0 0 0.5rem', color: 'var(--text-dim)' }}>Active Markets</h4>
                                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3b82f6' }}>3</div>
                            </div>
                            <div className="profile-card" style={{ textAlign: 'center', padding: '1.5rem', borderTop: '4px solid #10b981' }}>
                                <h4 style={{ margin: '0 0 0.5rem', color: 'var(--text-dim)' }}>Top Product</h4>
                                <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#10b981', paddingTop: '0.3rem' }}>Textiles</div>
                            </div>
                        </div>

                        <div className="charts-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
                            <div className="chart-card" style={{ background: 'var(--surface-light)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--border)' }}>
                                <h3 style={{ marginBottom: '1.5rem' }}>Export Volume by Country (Trends)</h3>
                                <Line
                                    data={{
                                        labels: stats.years,
                                        datasets: [
                                            { label: 'USA', data: stats.USA, borderColor: '#3b82f6', tension: 0.4, borderWidth: 3 },
                                            { label: 'Canada', data: stats.Canada, borderColor: '#10b981', tension: 0.4, borderWidth: 3 },
                                            { label: 'Australia', data: stats.Australia, borderColor: '#f59e0b', tension: 0.4, borderWidth: 3 }
                                        ]
                                    }}
                                    options={{ responsive: true, color: '#fff', scales: { x: { ticks: { color: '#94a3b8' } }, y: { ticks: { color: '#94a3b8' } } } }}
                                />
                            </div>

                            <div className="chart-card" style={{ background: 'var(--surface-light)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--border)' }}>
                                <h3 style={{ marginBottom: '1.5rem' }}>Market Distribution</h3>
                                <div style={{ maxHeight: '300px', display: 'flex', justifyContent: 'center' }}>
                                    <Pie
                                        data={{
                                            labels: ['USA', 'Canada', 'Australia'],
                                            datasets: [{
                                                data: [
                                                    stats.USA.reduce((a, b) => a + b, 0),
                                                    stats.Canada.reduce((a, b) => a + b, 0),
                                                    stats.Australia.reduce((a, b) => a + b, 0)
                                                ],
                                                backgroundColor: ['#3b82f6', '#10b981', '#f59e0b'],
                                                borderWidth: 0
                                            }]
                                        }}
                                        options={{ responsive: true, maintainAspectRatio: false, color: '#fff', plugins: { legend: { position: 'right', labels: { color: '#fff' } } } }}
                                    />
                                </div>
                            </div>

                            <div className="chart-card" style={{ gridColumn: '1 / -1', background: 'var(--surface-light)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--border)' }}>
                                <h3 style={{ marginBottom: '1.5rem' }}>Popular Commodities Exported</h3>
                                <div style={{ height: '300px' }}>
                                    <Bar
                                        data={{
                                            labels: stats.goods.labels,
                                            datasets: [
                                                {
                                                    label: 'Total Export Volume',
                                                    data: stats.goods.USA.map((val, idx) => val + stats.goods.Canada[idx] + stats.goods.Australia[idx]),
                                                    backgroundColor: 'rgba(245, 158, 11, 0.8)',
                                                    borderRadius: 6
                                                }
                                            ]
                                        }}
                                        options={{ responsive: true, maintainAspectRatio: false, color: '#fff', scales: { x: { ticks: { color: '#94a3b8' } }, y: { ticks: { color: '#94a3b8' } } } }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'tariffs' && (
                    <div className="dash-content">
                        <Tariffs exporterId={user.id} />
                    </div>
                )}

                {activeTab === 'meetings' && (
                    <div className="dash-content">
                        <div className="section-title">📅 Scheduled Meetings</div>
                        <div className="section-sub">Upcoming meetings with importers</div>
                        <div className="profile-card">
                            {meetings.length === 0 ? (
                                <p style={{ textAlign: 'center', color: 'var(--text-dim)', padding: '2rem' }}>No meetings scheduled yet. Accept an incoming request so the importer can schedule a meet.</p>
                            ) : (
                                meetings.map(meet => (
                                    <div key={meet.id} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,215,0,0.15)', borderRadius: '12px', padding: '1.5rem', marginBottom: '1rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                                            <div>
                                                <h3 style={{ color: 'var(--gold)', marginBottom: '0.3rem' }}>Meet with {meet.importer_name}</h3>
                                                <p style={{ color: 'var(--text-dim)', margin: '0 0 0.5rem' }}>Product: <strong style={{ color: '#fff' }}>{meet.product}</strong></p>
                                                <p style={{ margin: '0' }}>📅 <strong>{meet.date}</strong> &nbsp; 🕐 <strong>{meet.time}</strong></p>
                                                {meet.notes && <p style={{ color: 'var(--text-dim)', marginTop: '0.5rem', fontStyle: 'italic' }}>"{meet.notes}"</p>}
                                            </div>
                                            <div style={{ background: 'rgba(255,215,0,0.08)', border: '1px solid rgba(255,215,0,0.3)', borderRadius: '10px', padding: '1rem', minWidth: '200px' }}>
                                                <div style={{ color: 'var(--gold)', fontWeight: '700', marginBottom: '0.5rem' }}>📞 Importer Contact</div>
                                                <div style={{ fontSize: '0.9rem', marginBottom: '0.3rem' }}>📧 {meet.importer_email}</div>
                                                <div style={{ fontSize: '0.9rem' }}>📱 {meet.importer_phone}</div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'resources' && (
                    <div className="dash-content">
                        <Resources />
                    </div>
                )}
            </div>
        </div>
    );
}
