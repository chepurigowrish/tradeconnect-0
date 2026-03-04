import { useState, useEffect } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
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

    useEffect(() => {
        if (activeTab === 'profile') fetchOrders();
        if (activeTab === 'requests') fetchRequests();
        if (activeTab === 'stats') fetchStats();
    }, [activeTab]);

    const fetchOrders = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/orders');
            setOrders(await res.json());
        } catch (e) {
            console.error('Failed to fetch orders');
        }
    };

    const fetchStats = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/stats');
            setStats(await res.json());
        } catch (e) {
            console.error('Failed to fetch stats');
        }
    };

    const fetchRequests = async () => {
        try {
            const res = await fetch(`http://localhost:5000/api/import_requests/exporter/${user.id}`);
            setIncomingRequests(await res.json());
        } catch (e) {
            console.error('Failed to fetch requests');
        }
    };

    const handleRequestAction = async (reqId, status) => {
        try {
            await fetch(`http://localhost:5000/api/import_request/${reqId}/status`, {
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
            await fetch('http://localhost:5000/api/submit_order', {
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
                <button className={`nav-btn ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>Profile</button>
                <button className={`nav-btn ${activeTab === 'requests' ? 'active' : ''}`} onClick={() => setActiveTab('requests')}>Incoming Requests</button>
                <button className={`nav-btn ${activeTab === 'stats' ? 'active' : ''}`} onClick={() => setActiveTab('stats')}>Statistics</button>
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
                        <div className="section-title">Export Statistics (2020-2025)</div>
                        <div className="section-sub">Data analysis and heat maps of global trade</div>

                        <div className="charts-grid">
                            <div className="chart-card">
                                <h3>Export Volume by Country</h3>
                                <Line
                                    data={{
                                        labels: stats.years,
                                        datasets: [
                                            { label: 'USA', data: stats.USA, borderColor: '#3b82f6', tension: 0.4 },
                                            { label: 'Canada', data: stats.Canada, borderColor: '#10b981', tension: 0.4 },
                                            { label: 'Australia', data: stats.Australia, borderColor: '#f59e0b', tension: 0.4 }
                                        ]
                                    }}
                                    options={{ responsive: true, color: '#fff', scales: { x: { ticks: { color: '#94a3b8' } }, y: { ticks: { color: '#94a3b8' } } } }}
                                />
                            </div>
                            <div className="chart-card">
                                <h3>Popular Commodities</h3>
                                <Bar
                                    data={{
                                        labels: stats.goods.labels,
                                        datasets: [
                                            { label: 'Exports', data: stats.goods.USA.map((val, idx) => val + stats.goods.Canada[idx] + stats.goods.Australia[idx]), backgroundColor: '#f59e0b' }
                                        ]
                                    }}
                                    options={{ responsive: true, color: '#fff', scales: { x: { ticks: { color: '#94a3b8' } }, y: { ticks: { color: '#94a3b8' } } } }}
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
