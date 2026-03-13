import { useState, useEffect } from 'react';

export default function ShipmentProcess({ exporterId }) {
    const [shipments, setShipments] = useState([]);
    const [activeShipment, setActiveShipment] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchShipments();
    }, []);

    const fetchShipments = async () => {
        try {
            const res = await fetch(`/api/shipments/exporter/${exporterId}?t=${Date.now()}`);
            setShipments(await res.json());
        } catch (e) {
            console.error('Failed to fetch shipments', e);
        }
    };

    const handleStartNewShipment = () => {
        setActiveShipment('NEW');
    };

    const handleCreateOrder = async (e) => {
        e.preventDefault();
        setLoading(true);
        const orderData = {
            buyerName: e.target.buyerName.value,
            country: e.target.country.value,
            product: e.target.product.value,
            qty: e.target.qty.value,
            price: e.target.price.value,
            incoterms: e.target.incoterms.value
        };

        try {
            const res = await fetch('/api/shipment/create-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ exporterId, orderData })
            });
            const data = await res.json();
            if (data.success) {
                setActiveShipment(data.shipment);
                fetchShipments();
            }
        } catch (e) {
            alert('Failed to initiate shipment');
        }
        setLoading(false);
    };

    const handleVerifyIEC = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch(`/api/shipment/${activeShipment.id}/verify-iec`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    iec: e.target.iec.value,
                    pan: e.target.pan.value,
                    companyName: e.target.companyName.value
                })
            });
            const data = await res.json();
            if (data.success) {
                setActiveShipment(data.shipment);
                fetchShipments();
            } else {
                alert(data.message);
            }
        } catch (e) {
            alert('Verification failed');
        }
        setLoading(false);
    };

    const handleGenerateDocs = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/shipment/${activeShipment.id}/generate-documents`, { method: 'POST' });
            const data = await res.json();
            if (data.success) {
                setActiveShipment(data.shipment);
                fetchShipments();
            }
        } catch (e) {
            alert('Failed to generate documents');
        }
        setLoading(false);
    };

    const handleFileCustoms = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch(`/api/shipment/${activeShipment.id}/file-customs`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    port: e.target.port.value,
                    hsCode: e.target.hsCode.value,
                    value: e.target.value.value,
                    weight: e.target.weight.value
                })
            });
            const data = await res.json();
            if (data.success) {
                setActiveShipment(data.shipment);
                fetchShipments();
            }
        } catch (e) {
            alert('Failed to file customs');
        }
        setLoading(false);
    };

    const handleBookLogistics = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch(`/api/shipment/${activeShipment.id}/book-logistics`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    logisticsData: {
                        mode: e.target.mode.value,
                        company: e.target.company.value,
                        departure: e.target.departure.value,
                        destination: e.target.destination.value,
                        eta: e.target.eta.value
                    }
                })
            });
            const data = await res.json();
            if (data.success) {
                setActiveShipment(data.shipment);
                fetchShipments();
            }
        } catch (e) {
            alert('Failed to book logistics');
        }
        setLoading(false);
    };

    const handleTrackShipment = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/shipment/${activeShipment.id}/track-shipment`, { method: 'POST' });
            const data = await res.json();
            if (data.success) {
                setActiveShipment(data.shipment);
                fetchShipments();
            }
        } catch (e) {
            alert('Failed to update tracking');
        }
        setLoading(false);
    };

    const handleConfirmPayment = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch(`/api/shipment/${activeShipment.id}/confirm-payment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    method: e.target.method.value,
                    bank: e.target.bank.value,
                    transactionId: e.target.transactionId.value
                })
            });
            const data = await res.json();
            if (data.success) {
                setActiveShipment(data.shipment);
                fetchShipments();
            }
        } catch (e) {
            alert('Failed to confirm payment');
        }
        setLoading(false);
    };

    // Main List View
    if (!activeShipment) {
        return (
            <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h3 style={{ margin: 0 }}>Active Shipments</h3>
                    <button className="btn-gold btn-sm" onClick={handleStartNewShipment}>+ Start New Export Workflow</button>
                </div>

                {shipments.length === 0 ? (
                    <p style={{ color: 'var(--text-dim)' }}>No active export workflows found. Start a new workflow above.</p>
                ) : (
                    <table className="orders-table">
                        <thead>
                            <tr>
                                <th>Workflow ID</th>
                                <th>Buyer & Destination</th>
                                <th>Product</th>
                                <th>Progress</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {shipments.map(s => (
                                <tr key={s.id}>
                                    <td>#{s.id}</td>
                                    <td>{s.order.buyerName} <br /><small style={{ color: 'var(--text-dim)' }}>{s.order.country}</small></td>
                                    <td>{s.order.product}</td>
                                    <td><progress value={s.current_step} max="7" style={{ width: '80px', marginRight: '10px' }}></progress> {s.current_step}/7</td>
                                    <td><span className={`badge ${s.current_step === 7 ? 'badge-shipped' : 'badge-pending'}`}>{s.status}</span></td>
                                    <td>
                                        <button className="btn-outline btn-sm" onClick={() => setActiveShipment(s)}>Continue</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        );
    }

    const step = activeShipment === 'NEW' ? 1 : activeShipment.current_step + (activeShipment.current_step === 7 ? 0 : 1);

    // Stepper UI
    return (
        <div>
            <button className="btn-outline btn-sm" onClick={() => setActiveShipment(null)} style={{ marginBottom: '1.5rem' }}>&larr; Back to Shipments</button>
            <div className="section-title">Shipment Progress</div>
            <div className="section-sub">{activeShipment === 'NEW' ? 'Start a new export workflow' : `Workflow #${activeShipment.id} — ${activeShipment.status}`}</div>

            {/* Stepper display */}
            <div style={{ display: 'flex', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '8px', marginBottom: '2rem', overflowX: 'auto', gap: '1rem' }}>
                {['Confirm Order', 'IEC Setup', 'Documents', 'Customs', 'Logistics', 'Tracking', 'Payment'].map((name, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', opacity: step >= i + 1 ? 1 : 0.4 }}>
                        <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: step > i + 1 ? 'var(--success)' : step === i + 1 ? 'var(--gold)' : '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: step === i + 1 ? '#000' : '#fff', fontSize: '12px' }}>
                            {step > i + 1 ? '✓' : i + 1}
                        </div>
                        <span style={{ marginLeft: '8px', fontSize: '12px', whiteSpace: 'nowrap', fontWeight: step === i + 1 ? 'bold' : 'normal', color: step === i + 1 ? 'var(--gold)' : '#fff' }}>{name}</span>
                        {i < 6 && <div style={{ width: '30px', height: '2px', background: step > i + 1 ? 'var(--success)' : '#334155', margin: '0 10px' }}></div>}
                    </div>
                ))}
            </div>

            {/* Step 1: Export Order Confirmation */}
            {step === 1 && (
                <div className="profile-card">
                    <h3>Step 1: Export Order Confirmation</h3>
                    <p style={{ color: 'var(--text-dim)', marginBottom: '1.5rem' }}>Input the purchase order details from the international buyer.</p>
                    <form onSubmit={handleCreateOrder} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group"><label>Buyer Name</label><input type="text" name="buyerName" required /></div>
                        <div className="form-group"><label>Destination Country</label><input type="text" name="country" required /></div>
                        <div className="form-group"><label>Product Name</label><input type="text" name="product" required /></div>
                        <div className="form-group"><label>Quantity</label><input type="text" name="qty" required /></div>
                        <div className="form-group"><label>Total Price (USD)</label><input type="text" name="price" required /></div>
                        <div className="form-group"><label>Incoterms</label>
                            <select name="incoterms" required>
                                <option value="FOB">FOB (Free on Board)</option>
                                <option value="CIF">CIF (Cost, Insurance, Freight)</option>
                                <option value="EXW">EXW (Ex Works)</option>
                            </select>
                        </div>
                        <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
                            <button className="btn-gold" type="submit" disabled={loading}>{loading ? 'Generating...' : 'Confirm Order & Generate Record'}</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Step 2: IEC Verification */}
            {step === 2 && (
                <div className="profile-card">
                    <h3>Step 2: Exporter IEC Verification</h3>
                    <p style={{ color: 'var(--text-dim)', marginBottom: '1.5rem' }}>Verify your Import Export Code to proceed with DGFT clearance.</p>
                    <form onSubmit={handleVerifyIEC} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '400px' }}>
                        <div className="form-group"><label>IEC Number (10 digits)</label><input type="text" name="iec" minLength="10" maxLength="10" required /></div>
                        <div className="form-group"><label>PAN</label><input type="text" name="pan" required /></div>
                        <div className="form-group"><label>Company Name</label><input type="text" name="companyName" required /></div>
                        <button className="btn-gold" type="submit" disabled={loading}>Verify IEC</button>
                    </form>
                </div>
            )}

            {/* Step 3: Document Generation */}
            {step === 3 && (
                <div className="profile-card">
                    <h3>Step 3: Document Generation</h3>
                    <p style={{ color: 'var(--text-dim)', marginBottom: '1.5rem' }}>Auto-generate legally required export documentation for customs and shipping.</p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', borderLeft: '3px solid var(--gold)' }}>📄 Commercial Invoice.pdf</div>
                        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', borderLeft: '3px solid var(--gold)' }}>📋 Packing List.pdf</div>
                        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', borderLeft: '3px solid var(--gold)' }}>📜 Certificate of Origin.pdf</div>
                        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', borderLeft: '3px solid var(--gold)' }}>🛡️ Insurance Certificate.pdf</div>
                    </div>
                    <button className="btn-gold" onClick={handleGenerateDocs} disabled={loading}>Sign & Generate All Documents</button>
                </div>
            )}

            {/* Step 4: Customs Filing */}
            {step === 4 && (
                <div className="profile-card">
                    <h3>Step 4: ICEDASH Customs Filing</h3>
                    <p style={{ color: 'var(--text-dim)', marginBottom: '1.5rem' }}>File your shipment bill via Indian Customs Electronic Gateway.</p>
                    <form onSubmit={handleFileCustoms} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group"><label>Port of Export</label>
                            <select name="port" required>
                                <option value="Jawaharlal Nehru Port">Jawaharlal Nehru Port (JNPT)</option>
                                <option value="Chennai Port">Chennai Port</option>
                                <option value="Mundra Port">Mundra Port</option>
                                <option value="Mumbai Port">Mumbai Port</option>
                            </select>
                        </div>
                        <div className="form-group"><label>Product HS Code</label><input type="text" name="hsCode" placeholder="e.g. 1006.30" required /></div>
                        <div className="form-group"><label>Shipment Value (INR)</label><input type="text" name="value" required /></div>
                        <div className="form-group"><label>Gross Weight (kg/tons)</label><input type="text" name="weight" required /></div>
                        <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
                            <button className="btn-gold" type="submit" disabled={loading}>Submit & Generate Shipping Bill</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Step 5: Logistics Booking */}
            {step === 5 && (
                <div className="profile-card">
                    <h3>Step 5: Logistics & Transport Booking</h3>
                    <p style={{ color: 'var(--text-dim)', marginBottom: '1.5rem' }}>Book your container and transport space and receive the Bill of Lading / Airway Bill.</p>
                    <form onSubmit={handleBookLogistics} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group"><label>Transport Mode</label>
                            <select name="mode" required>
                                <option value="Sea">🚢 Sea Freight</option>
                                <option value="Air">✈️ Air Freight</option>
                            </select>
                        </div>
                        <div className="form-group"><label>Shipping Company</label>
                            <select name="company" required>
                                <option value="Maersk">Maersk</option>
                                <option value="MSC">MSC</option>
                                <option value="Hapag-Lloyd">Hapag-Lloyd</option>
                                <option value="FedEx Express">FedEx Express (Air)</option>
                            </select>
                        </div>
                        <div className="form-group"><label>Departure Port</label><input type="text" name="departure" defaultValue={activeShipment.customs.port} readOnly style={{ opacity: 0.7 }} /></div>
                        <div className="form-group"><label>Destination Country</label><input type="text" name="destination" defaultValue={activeShipment.order.country} readOnly style={{ opacity: 0.7 }} /></div>
                        <div className="form-group"><label>Estimated Delivery Date</label><input type="date" name="eta" required min={new Date().toISOString().split('T')[0]} /></div>

                        <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
                            <button className="btn-gold" type="submit" disabled={loading}>Confirm Booking</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Step 6: Tracking */}
            {step === 6 && (
                <div className="profile-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3>Step 6: Live Shipment Tracking</h3>
                        <div className="badge badge-pending" style={{ fontSize: '1rem' }}>Status: {activeShipment.tracking.status}</div>
                    </div>
                    <p style={{ color: 'var(--text-dim)', marginBottom: '1.5rem' }}>Tracking ID: <strong>{activeShipment.logistics.bill_number}</strong> | Mode: <strong>{activeShipment.logistics.mode}</strong> | Carrier: <strong>{activeShipment.logistics.company}</strong></p>

                    <div style={{ position: 'relative', margin: '3rem 0', paddingLeft: '2rem', borderLeft: '2px solid rgba(255,215,0,0.3)' }}>
                        <div style={{ position: 'relative', marginBottom: '2rem' }}>
                            <div style={{ position: 'absolute', left: '-35px', top: '0', width: '16px', height: '16px', borderRadius: '50%', background: 'var(--success)', border: '4px solid #111827' }}></div>
                            <h4 style={{ margin: 0, color: 'var(--gold)' }}>Customs Cleared</h4>
                            <small style={{ color: 'var(--text-dim)' }}>{activeShipment.customs.port}</small>
                        </div>
                        <div style={{ position: 'relative', marginBottom: '2rem' }}>
                            <div style={{ position: 'absolute', left: '-35px', top: '0', width: '16px', height: '16px', borderRadius: '50%', background: 'var(--gold)', border: '4px solid #111827' }}></div>
                            <h4 style={{ margin: 0, color: 'var(--gold)' }}>In Transit (Dispatched)</h4>
                            <small style={{ color: 'var(--text-dim)' }}>Carrier: {activeShipment.logistics.company}</small>
                        </div>
                        <div style={{ position: 'relative', opacity: 0.4 }}>
                            <div style={{ position: 'absolute', left: '-35px', top: '0', width: '16px', height: '16px', borderRadius: '50%', background: '#334155', border: '4px solid #111827' }}></div>
                            <h4 style={{ margin: 0 }}>Arrived at Destination</h4>
                            <small>{activeShipment.order.country} Port</small>
                        </div>
                    </div>
                    <button className="btn-outline" onClick={handleTrackShipment} disabled={loading} style={{ border: '1px solid var(--success)', color: 'var(--success)' }}>Simulate "Delivered" Update</button>
                </div>
            )}

            {/* Step 7: Payment Settlement */}
            {step === 7 && (
                <div className="profile-card">
                    {activeShipment.current_step === 7 ? (
                        <div style={{ textAlign: 'center', padding: '2rem' }}>
                            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎉</div>
                            <h2 style={{ color: 'var(--success)', marginBottom: '1rem' }}>Workflow Completed!</h2>
                            <p style={{ color: 'var(--text-dim)' }}>The payment has been settled and the shipment workflow is complete.</p>
                            <div style={{ marginTop: '2rem', display: 'inline-block', background: 'rgba(255,255,255,0.05)', padding: '1rem 2rem', borderRadius: '8px', textAlign: 'left' }}>
                                <p style={{ margin: '0 0 0.5rem' }}>Transaction ID: <strong style={{ color: 'var(--gold)' }}>{activeShipment.payment.transaction_id}</strong></p>
                                <p style={{ margin: '0' }}>Final Amount: <strong style={{ color: 'var(--gold)' }}>${activeShipment.order.price}</strong> ({activeShipment.payment.method})</p>
                            </div>
                        </div>
                    ) : (
                        <>
                            <h3>Step 7: Payment Settlement</h3>
                            <p style={{ color: 'var(--text-dim)', marginBottom: '1.5rem' }}>Acknowledge receipt of international payment.</p>
                            <form onSubmit={handleConfirmPayment} style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', maxWidth: '400px' }}>
                                <div className="form-group"><label>Payment Method</label>
                                    <select name="method" required>
                                        <option value="Letter of Credit (LC)">Letter of Credit (LC)</option>
                                        <option value="Wire Transfer (T/T)">Wire Transfer (T/T)</option>
                                        <option value="Advance Payment">Advance Payment</option>
                                    </select>
                                </div>
                                <div className="form-group"><label>Receiving Bank Name</label><input type="text" name="bank" required /></div>
                                <div className="form-group"><label>Transaction ID / Swift Ref</label><input type="text" name="transactionId" required /></div>

                                <button className="btn-gold" type="submit" disabled={loading} style={{ marginTop: '1rem' }}>Confirm Receipt of ${activeShipment.order.price}</button>
                            </form>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
