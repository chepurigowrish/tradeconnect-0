import { useState, useEffect } from 'react';

export default function ImporterShipmentProcess({ importerId }) {
    const [shipments, setShipments] = useState([]);
    const [activeShipment, setActiveShipment] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchShipments();
    }, []);

    const fetchShipments = async () => {
        try {
            const res = await fetch(`/api/import-shipments/importer/${importerId}?t=${Date.now()}`);
            setShipments(await res.json());
        } catch (e) {
            console.error('Failed to fetch import shipments', e);
        }
    };

    const handleVerifyDocs = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/import-shipment/${activeShipment.id}/verify-documents`, { method: 'POST' });
            const data = await res.json();
            if (data.success) {
                setActiveShipment(data.shipment);
                fetchShipments();
            }
        } catch (e) {
            alert('Verification failed');
        }
        setLoading(false);
    };

    const handleSubmitCustoms = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch(`/api/import-shipment/${activeShipment.id}/submit-customs`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    hsCode: e.target.hsCode.value,
                    description: e.target.description.value,
                    value: e.target.value.value,
                    origin: e.target.origin.value
                })
            });
            const data = await res.json();
            if (data.success) {
                setActiveShipment(data.shipment);
                fetchShipments();
            }
        } catch (e) {
            alert('Customs submission failed');
        }
        setLoading(false);
    };

    const handlePayDuty = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch(`/api/import-shipment/${activeShipment.id}/pay-import-duty`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    dutyAmount: e.target.dutyAmount.value,
                    charges: e.target.charges.value,
                    method: e.target.method.value
                })
            });
            const data = await res.json();
            if (data.success) {
                setActiveShipment(data.shipment);
                fetchShipments();
            }
        } catch (e) {
            alert('Payment failed');
        }
        setLoading(false);
    };

    const handleReleaseCargo = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/import-shipment/${activeShipment.id}/release-cargo`, { method: 'POST' });
            const data = await res.json();
            if (data.success) {
                setActiveShipment(data.shipment);
                fetchShipments();
            }
        } catch (e) {
            alert('Release failed');
        }
        setLoading(false);
    };

    const handleArrangeTransport = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch(`/api/import-shipment/${activeShipment.id}/arrange-transport`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    mode: e.target.mode.value,
                    company: e.target.company.value,
                    address: e.target.address.value,
                    eta: e.target.eta.value
                })
            });
            const data = await res.json();
            if (data.success) {
                setActiveShipment(data.shipment);
                fetchShipments();
            }
        } catch (e) {
            alert('Transport booking failed');
        }
        setLoading(false);
    };

    const handleConfirmDelivery = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch(`/api/import-shipment/${activeShipment.id}/confirm-delivery`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    qtyVerified: e.target.qtyVerified.checked,
                    quality: e.target.quality.value,
                    damageReport: e.target.damageReport.value
                })
            });
            const data = await res.json();
            if (data.success) {
                setActiveShipment(data.shipment);
                fetchShipments();
            }
        } catch (e) {
            alert('Delivery confirmation failed');
        }
        setLoading(false);
    };

    // Main List View
    if (!activeShipment) {
        return (
            <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h3 style={{ margin: 0 }}>Incoming Shipments</h3>
                    <button className="btn-outline btn-sm" onClick={fetchShipments}>↻ Refresh List</button>
                </div>

                {shipments.length === 0 ? (
                    <p style={{ color: 'var(--text-dim)' }}>No incoming shipments found. Wait for an exporter to dispatch an order.</p>
                ) : (
                    <table className="orders-table">
                        <thead>
                            <tr>
                                <th>Shipment ID</th>
                                <th>Exporter</th>
                                <th>Product Details</th>
                                <th>ETA</th>
                                <th>Progress</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {shipments.map(s => (
                                <tr key={s.id}>
                                    <td>#{s.id}</td>
                                    <td>{s.exporter_name} <br /><small style={{ color: 'var(--text-dim)' }}>{s.port_of_origin}</small></td>
                                    <td>{s.product} <br /><small style={{ color: 'var(--text-dim)' }}>{s.qty}</small></td>
                                    <td>{s.eta}</td>
                                    <td><progress value={s.current_step} max="8" style={{ width: '80px', marginRight: '10px' }}></progress> {s.current_step}/8</td>
                                    <td><span className={`badge ${s.current_step === 8 ? 'badge-shipped' : 'badge-pending'}`}>{s.status}</span></td>
                                    <td>
                                        <button className="btn-outline btn-sm" onClick={() => setActiveShipment(s)}>Manage</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        );
    }

    const step = activeShipment.current_step + (activeShipment.current_step === 8 ? 0 : 1);

    // Stepper UI
    return (
        <div>
            <button className="btn-outline btn-sm" onClick={() => setActiveShipment(null)} style={{ marginBottom: '1.5rem' }}>&larr; Back to Shipments</button>
            <div className="section-title">Import Clearance Process</div>
            <div className="section-sub">Shipment #{activeShipment.id} — {activeShipment.status}</div>

            {/* Stepper display */}
            <div style={{ display: 'flex', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '8px', marginBottom: '2rem', overflowX: 'auto', gap: '1rem' }}>
                {['Notification', 'Tracking', 'Verify Docs', 'Customs', 'Pay Duty', 'Release', 'Transport', 'Delivery'].map((name, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', opacity: step >= i + 1 ? 1 : 0.4 }}>
                        <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: step > i + 1 ? 'var(--success)' : step === i + 1 ? 'var(--gold)' : '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: step === i + 1 ? '#000' : '#fff', fontSize: '10px', flexShrink: 0 }}>
                            {step > i + 1 ? '✓' : i + 1}
                        </div>
                        <span style={{ marginLeft: '6px', fontSize: '11px', whiteSpace: 'nowrap', fontWeight: step === i + 1 ? 'bold' : 'normal', color: step === i + 1 ? 'var(--gold)' : '#fff' }}>{name}</span>
                        {i < 7 && <div style={{ width: '20px', height: '2px', background: step > i + 1 ? 'var(--success)' : '#334155', margin: '0 8px' }}></div>}
                    </div>
                ))}
            </div>

            {/* Step 1: Shipment Notification */}
            {step === 1 && (
                <div className="profile-card">
                    <h3>Step 1: Shipment Dispatched</h3>
                    <p style={{ color: 'var(--text-dim)', marginBottom: '1.5rem' }}>The exporter has dispatched your goods. Review the incoming details and documents.</p>
                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
                        <p><strong>Exporter:</strong> {activeShipment.exporter_name}</p>
                        <p><strong>Product:</strong> {activeShipment.product} ({activeShipment.qty})</p>
                        <p><strong>Port of Origin:</strong> {activeShipment.port_of_origin}</p>
                        <p><strong>Estimated Arrival:</strong> {activeShipment.eta}</p>
                    </div>
                    <h4>Exporter Documents</h4>
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
                        <div className="btn-outline" style={{ display: 'block', textAlign: 'center' }}>📄 Commercial Invoice</div>
                        <div className="btn-outline" style={{ display: 'block', textAlign: 'center' }}>📋 Packing List</div>
                        <div className="btn-outline" style={{ display: 'block', textAlign: 'center' }}>🚢 Bill of Lading</div>
                        <div className="btn-outline" style={{ display: 'block', textAlign: 'center' }}>📜 Certificate of Origin</div>
                    </div>
                    <button className="btn-gold" onClick={() => { setActiveShipment(prev => ({ ...prev, current_step: 1 })); fetchShipments(); alert('Acknowledged!'); }}>Acknowledge Receipt & Track</button>
                    {/* Hack to just advance UI for testing, but typically this step is passive or tracked automatically */}
                    <button className="btn-gold" onClick={() => { activeShipment.current_step = 2; fetchShipments(); }} style={{ marginLeft: '1rem' }}>Advance to Tracking &rarr;</button>
                </div>
            )}

            {/* Step 2: Shipment Tracking */}
            {step === 2 && (
                <div className="profile-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3>Step 2: Ocean Freight Tracking</h3>
                        <div className="badge badge-pending" style={{ fontSize: '1rem' }}>ETA: {activeShipment.eta}</div>
                    </div>
                    <p style={{ color: 'var(--text-dim)', marginBottom: '2rem' }}>Live tracking of vessel from {activeShipment.port_of_origin} to Destination Port.</p>

                    <div style={{ position: 'relative', margin: '3rem 0', paddingLeft: '2rem', borderLeft: '2px dashed var(--gold)' }}>
                        {activeShipment.tracking.timeline.map((point, idx) => (
                            <div key={idx} style={{ position: 'relative', marginBottom: '2rem' }}>
                                <div style={{ position: 'absolute', left: '-35px', top: '0', width: '16px', height: '16px', borderRadius: '50%', background: 'var(--gold)', border: '4px solid #111827' }}></div>
                                <h4 style={{ margin: 0, color: 'var(--gold)' }}>{point.status}</h4>
                                <small style={{ color: 'var(--text-dim)' }}>{point.date}</small>
                            </div>
                        ))}
                        <div style={{ position: 'relative', opacity: 0.4 }}>
                            <div style={{ position: 'absolute', left: '-35px', top: '0', width: '16px', height: '16px', borderRadius: '50%', background: '#334155', border: '4px solid #111827' }}></div>
                            <h4 style={{ margin: 0 }}>Arrived at Destination Port</h4>
                            <small>Pending Vessel Docking</small>
                        </div>
                    </div>
                    <button className="btn-gold" onClick={() => { activeShipment.current_step = 2; }}>Tracking is live... waiting for arrival</button>
                    <button className="btn-outline" onClick={handleVerifyDocs} style={{ marginLeft: '1rem' }}>Simulate Vessel Arrival (Advance) &rarr;</button>
                </div>
            )}

            {/* Step 3: Document Verification */}
            {step === 3 && (
                <div className="profile-card">
                    <h3>Step 3: Verification for Customs</h3>
                    <p style={{ color: 'var(--text-dim)', marginBottom: '1.5rem' }}>Vessel arrived. Verify all exporter documents before submitting your Bill of Entry.</p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', marginBottom: '2rem', maxWidth: '400px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                            <span>Commercial Invoice</span> <span style={{ color: 'var(--success)' }}>Valid ✓</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                            <span>Packing List</span> <span style={{ color: 'var(--success)' }}>Valid ✓</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                            <span>Bill of Lading</span> <span style={{ color: 'var(--success)' }}>Valid ✓</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                            <span>Country of Origin Certificate</span> <span style={{ color: 'var(--success)' }}>Valid ✓</span>
                        </div>
                    </div>
                    <button className="btn-gold" onClick={handleVerifyDocs} disabled={loading}>Approve All Documents</button>
                    <button className="btn-outline" style={{ marginLeft: '1rem', borderColor: '#ef4444', color: '#ef4444' }}>Flag Issue</button>
                </div>
            )}

            {/* Step 4: Customs Clearance */}
            {step === 4 && (
                <div className="profile-card">
                    <h3>Step 4: Importer Customs Clearance (ICEGATE)</h3>
                    <p style={{ color: 'var(--text-dim)', marginBottom: '1.5rem' }}>File your Bill of Entry with Indian Customs for inward processing.</p>
                    <form onSubmit={handleSubmitCustoms} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group"><label>Product HS Code</label><input type="text" name="hsCode" placeholder="e.g. 8481.80" required /></div>
                        <div className="form-group"><label>Detailed Description</label><input type="text" name="description" defaultValue={activeShipment.product} required /></div>
                        <div className="form-group"><label>Assessable Value (INR)</label><input type="number" name="value" required /></div>
                        <div className="form-group"><label>Country of Origin</label><input type="text" name="origin" defaultValue="USA" required /></div>
                        <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
                            <button className="btn-gold" type="submit" disabled={loading}>Submit Bill of Entry</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Step 5: Import Duty Payment */}
            {step === 5 && (
                <div className="profile-card">
                    <h3>Step 5: Import Duty Payment</h3>
                    <p style={{ color: 'var(--text-dim)', marginBottom: '1.5rem' }}>Your Bill of Entry is assessed. Pay the required import duties and surcharges.</p>

                    <div style={{ background: 'rgba(255,215,0,0.05)', border: '1px solid rgba(255,215,0,0.2)', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem' }}>
                        <h4 style={{ color: 'var(--gold)', marginTop: 0 }}>Customs Assessment (BOE: {activeShipment.customs.bill_of_entry})</h4>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}><span>Basic Customs Duty (BCD):</span> <span>₹ 45,000</span></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}><span>IGST:</span> <span>₹ 18,500</span></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}><span>Social Welfare Surcharge:</span> <span>₹ 4,500</span></div>
                        <hr style={{ borderColor: 'rgba(255,255,255,0.1)' }} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 'bold' }}><span>Total Payable:</span> <span style={{ color: 'var(--gold)' }}>₹ 68,000</span></div>
                    </div>

                    <form onSubmit={handlePayDuty} style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', maxWidth: '400px' }}>
                        <div className="form-group"><label>Duty Amount (INR)</label><input type="text" name="dutyAmount" defaultValue="68000" readOnly style={{ opacity: 0.7 }} /></div>
                        <div className="form-group"><label>Gateway/Processing Charges</label><input type="text" name="charges" defaultValue="250" readOnly style={{ opacity: 0.7 }} /></div>
                        <div className="form-group"><label>Payment Method</label>
                            <select name="method" required>
                                <option value="E-Payment (ICEGATE)">E-Payment (ICEGATE Bank Transfer)</option>
                                <option value="Letter of Credit">Letter of Credit (Pre-authorized)</option>
                            </select>
                        </div>
                        <button className="btn-gold" type="submit" disabled={loading} style={{ marginTop: '1rem' }}>Pay Total Duties</button>
                    </form>
                </div>
            )}

            {/* Step 6: Cargo Release */}
            {step === 6 && (
                <div className="profile-card">
                    <h3>Step 6: Out of Charge & Cargo Release</h3>
                    <p style={{ color: 'var(--text-dim)', marginBottom: '1.5rem' }}>Customs Out of Charge has been granted. Generate Delivery Order to exit the port.</p>
                    <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', background: 'rgba(16, 185, 129, 0.1)', padding: '2rem', borderRadius: '12px', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                        <div style={{ fontSize: '3rem' }}>✅</div>
                        <div>
                            <h4 style={{ margin: '0 0 0.5rem', color: '#10b981' }}>Customs Cleared "Out of Charge"</h4>
                            <p style={{ margin: 0 }}>Your cargo is officially cleared and released by authorities.</p>
                        </div>
                    </div>
                    <button className="btn-gold" onClick={handleReleaseCargo} style={{ marginTop: '2rem' }} disabled={loading}>Generate Delivery Order & Release Cargo</button>
                </div>
            )}

            {/* Step 7: Inland Transportation */}
            {step === 7 && (
                <div className="profile-card">
                    <h3>Step 7: Inland Warehouse Transportation</h3>
                    <p style={{ color: 'var(--text-dim)', marginBottom: '1.5rem' }}>Cargo released. Book inland transport to move the container from the Port to your Destination Facility.</p>
                    <form onSubmit={handleArrangeTransport} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group"><label>Transport Mode</label>
                            <select name="mode" required>
                                <option value="Heavy Truck">Heavy Duty Truck</option>
                                <option value="Rail">Freight Rail</option>
                            </select>
                        </div>
                        <div className="form-group"><label>Logistics Company</label>
                            <select name="company" required>
                                <option value="Blue Dart">Blue Dart</option>
                                <option value="Delhivery">Delhivery Cargo</option>
                                <option value="TCI Freight">TCI Freight</option>
                            </select>
                        </div>
                        <div className="form-group" style={{ gridColumn: '1 / -1' }}><label>Final Warehouse Delivery Address</label><textarea name="address" rows="2" required placeholder="Enter full facility address"></textarea></div>
                        <div className="form-group"><label>Expected Delivery Date</label><input type="date" name="eta" required /></div>

                        <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
                            <button className="btn-gold" type="submit" disabled={loading}>Dispatch Container to Warehouse</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Step 8: Delivery Confirmation */}
            {step === 8 && (
                <div className="profile-card">
                    {activeShipment.current_step === 8 ? (
                        <div style={{ textAlign: 'center', padding: '2rem' }}>
                            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📦</div>
                            <h2 style={{ color: 'var(--gold)', marginBottom: '1rem' }}>Import Workflow Completed!</h2>
                            <p style={{ color: 'var(--text-dim)' }}>Goods have been received, inspected, and successfully imported into the destination country.</p>
                            <div style={{ marginTop: '2rem', display: 'inline-block', background: 'rgba(255,255,255,0.05)', padding: '1rem 2rem', borderRadius: '8px', textAlign: 'left' }}>
                                <p style={{ margin: '0 0 0.5rem' }}>Final Status: <strong style={{ color: 'var(--gold)' }}>Received securely in warehouse</strong></p>
                                <p style={{ margin: '0' }}>Quality Check: <strong style={{ color: 'var(--gold)' }}>{activeShipment.delivery.quality}</strong></p>
                            </div>
                        </div>
                    ) : (
                        <>
                            <h3>Step 8: Goods Inspection & Delivery</h3>
                            <p style={{ color: 'var(--text-dim)', marginBottom: '1.5rem' }}>The container has arrived at your warehouse. Inspect the goods and confirm final receipt.</p>
                            <form onSubmit={handleConfirmDelivery} style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', maxWidth: '400px' }}>
                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px' }}>
                                    <input type="checkbox" name="qtyVerified" id="qtyVerified" required style={{ width: '20px', height: '20px' }} />
                                    <label htmlFor="qtyVerified" style={{ margin: 0, cursor: 'pointer' }}>I confirm the bill of materials and quantity matches the order ({activeShipment.qty})</label>
                                </div>
                                <div className="form-group"><label>Quality Inspection Result</label>
                                    <select name="quality" required>
                                        <option value="Passed">Passed - No issues</option>
                                        <option value="Passed with Minor Defects">Passed - Minor defects observed</option>
                                        <option value="Failed">Failed - Major damage or discrepancy</option>
                                    </select>
                                </div>
                                <div className="form-group"><label>File Damage Report (Optional)</label><textarea name="damageReport" rows="2" placeholder="Describe any issues here..."></textarea></div>

                                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                    <button className="btn-gold" type="submit" disabled={loading} style={{ flex: 1 }}>Confirm Delivery & Close Shipment</button>
                                    <button className="btn-outline" type="button" style={{ borderColor: '#ef4444', color: '#ef4444' }}>Raise Dispute</button>
                                </div>
                            </form>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
