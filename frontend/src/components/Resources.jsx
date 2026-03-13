import { useState } from 'react';

const exportSteps = [
    {
        title: "1. Start a Business / Company Registration",
        desc: "First, you must register your business legally in India. Business types include Sole Proprietorship, Partnership, LLP, or Private Limited Company.",
        link: "https://www.mca.gov.in",
        authority: "Ministry of Corporate Affairs",
        docs: ["PAN Card", "Aadhaar Card", "Address proof", "Bank account"]
    },
    {
        title: "2. Obtain PAN for Business",
        desc: "PAN is mandatory for financial and export transactions.",
        link: "https://www.incometax.gov.in",
        authority: "Income Tax Department of India",
        docs: []
    },
    {
        title: "3. Open Current Bank Account",
        desc: "Open a current account in a bank for international transactions. The bank will issue an AD Code (Authorized Dealer Code), which is required for customs clearance.",
        link: "",
        authority: "",
        docsTitle: "Bank will issue:",
        docs: ["Bank Certificate", "AD Code (Authorized Dealer Code)"]
    },
    {
        title: "4. Apply for Import Export Code (IEC)",
        desc: "IEC is the most important license for export/import. Apply online through the portal of Directorate General of Foreign Trade.",
        link: "https://www.dgft.gov.in",
        authority: "Directorate General of Foreign Trade",
        docs: ["PAN card", "Aadhaar", "Bank certificate / cancelled cheque", "Address proof"],
        outputDocs: ["IEC Certificate"]
    },
    {
        title: "5. Register with Export Promotion Council",
        desc: "Exporters should register with an export promotion body, for example, the Federation of Indian Export Organisations.",
        link: "https://www.fieo.org",
        authority: "Federation of Indian Export Organisations",
        docsTitle: "Document issued:",
        docs: ["RCMC (Registration-Cum-Membership Certificate)"]
    },
    {
        title: "6. GST Registration",
        desc: "Exporters must register for GST to claim tax benefits.",
        link: "https://www.gst.gov.in",
        authority: "Goods and Services Tax Network",
        docs: []
    },
    {
        title: "7. Product Selection & Market Research",
        desc: "Choose the product and identify target countries. Check export opportunities using government trade portals.",
        link: "https://www.indiantradeportal.in",
        authority: "India Trade Portal",
        docs: []
    },
    {
        title: "8. Find International Buyers",
        desc: "Exporters find buyers through Trade fairs, B2B marketplaces (Alibaba, IndiaMART, TradeConnect), and Direct contacts.",
        link: "",
        authority: "",
        docsTitle: "Documents received:",
        docs: ["Purchase Order (PO)"]
    },
    {
        title: "9. Finalize Export Contract",
        desc: "Exporter and importer agree on Product price, Quantity, Shipping terms (FOB, CIF, EXW), and Payment method (Letter of Credit, Bank Transfer, Advance payment).",
        link: "",
        authority: "",
        docs: []
    },
    {
        title: "10. Manufacture or Procure Goods",
        desc: "Prepare the goods according to buyer specifications. This includes Quality inspection, Packaging, and Labeling.",
        link: "",
        authority: "",
        docs: []
    },
    {
        title: "11. Prepare Export Documents",
        desc: "Prepare the key export documents required. The Certificate of Origin is issued by bodies like the Federation of Indian Chambers of Commerce and Industry.",
        link: "https://www.ficci.in",
        authority: "Federation of Indian Chambers of Commerce and Industry",
        docsTitle: "Documents required:",
        docs: ["Commercial Invoice", "Packing List", "Certificate of Origin", "Insurance Certificate", "Inspection Certificate", "Phytosanitary Certificate (for plant products)"]
    },
    {
        title: "12. Customs Filing (Shipping Bill)",
        desc: "Exporter must file export details with customs through the Indian Customs Electronic Gateway.",
        link: "https://www.icegate.gov.in",
        authority: "Indian Customs Electronic Gateway",
        docsTitle: "Document generated:",
        docs: ["Shipping Bill"]
    },
    {
        title: "13. Send Goods to Port",
        desc: "Transport goods to seaport or airport. Major export ports include Jawaharlal Nehru Port, Chennai Port, and Visakhapatnam Port.",
        link: "",
        authority: "",
        docs: []
    },
    {
        title: "14. Shipment of Goods",
        desc: "Shipping company loads goods onto ship or aircraft.",
        link: "",
        authority: "",
        docsTitle: "Documents issued:",
        docs: ["Bill of Lading (Sea)", "Airway Bill (Air)"]
    },
    {
        title: "15. Payment from Importer",
        desc: "Importer pays the exporter through bank. This is regulated by the Reserve Bank of India.",
        link: "https://www.rbi.org.in",
        authority: "Reserve Bank of India",
        docsTitle: "Payment methods:",
        docs: ["Letter of Credit", "Bank transfer", "Advance payment"]
    }
];

export default function Resources() {
    const [expandedStep, setExpandedStep] = useState(null);

    return (
        <div style={{ animation: 'fadeIn 0.4s ease' }}>
            <div className="section-title">Import Process from India</div>
            <div className="section-sub">A complete step-by-step guide with official government links.</div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '2rem' }}>
                {exportSteps.map((step, index) => (
                    <div key={index} style={{
                        background: 'rgba(255,255,255,0.02)',
                        border: '1px solid rgba(255, 215, 0, 0.2)',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        boxShadow: expandedStep === index ? '0 4px 20px rgba(0,0,0,0.4)' : 'none',
                        transition: 'all 0.3s ease'
                    }}>
                        <div
                            onClick={() => setExpandedStep(expandedStep === index ? null : index)}
                            style={{
                                padding: '1.25rem 1.5rem',
                                cursor: 'pointer',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                background: expandedStep === index ? 'rgba(255, 215, 0, 0.08)' : 'transparent',
                            }}
                        >
                            <h3 style={{ margin: 0, fontSize: '1.2rem', color: expandedStep === index ? 'var(--gold)' : '#fff', transition: 'color 0.2s' }}>{step.title}</h3>
                            <div style={{
                                width: '32px', height: '32px', borderRadius: '50%', background: expandedStep === index ? 'var(--gold)' : 'rgba(255,255,255,0.1)',
                                color: expandedStep === index ? '#000' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem',
                                transition: 'all 0.3s ease', transform: expandedStep === index ? 'rotate(180deg)' : 'rotate(0)'
                            }}>
                                {expandedStep === index ? '−' : '+'}
                            </div>
                        </div>

                        {expandedStep === index && (
                            <div style={{ padding: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', animation: 'slideDown 0.3s ease-out forwards' }}>
                                <p style={{ margin: '0 0 1.5rem 0', lineHeight: '1.6', fontSize: '1.05rem', color: '#e2e8f0' }}>{step.desc}</p>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                                    <div>
                                        {step.authority && (
                                            <div style={{ marginBottom: '1rem' }}>
                                                <div style={{ fontSize: '0.85rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.3rem' }}>Authority</div>
                                                <div style={{ fontWeight: '500' }}>🏛️ {step.authority}</div>
                                            </div>
                                        )}
                                        {step.link && (
                                            <div>
                                                <div style={{ fontSize: '0.85rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.3rem' }}>Official Web Portal</div>
                                                <a href={step.link} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#4facfe', textDecoration: 'none', fontWeight: '500', background: 'rgba(79, 172, 254, 0.1)', padding: '0.5rem 1rem', borderRadius: '6px' }}>
                                                    🔗 Visit Portal <span>&rarr;</span>
                                                </a>
                                            </div>
                                        )}
                                    </div>

                                    {step.docs && step.docs.length > 0 && (
                                        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.25rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                            <div style={{ fontSize: '0.85rem', color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.75rem', fontWeight: 'bold' }}>{step.docsTitle || "Required Documents / Requirements:"}</div>
                                            <ul style={{ margin: '0', paddingLeft: '1.5rem', color: '#cbd5e1', lineHeight: '1.8' }}>
                                                {step.docs.map((doc, i) => <li key={i}>{doc}</li>)}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div style={{ marginTop: '3rem', padding: '2rem', background: 'rgba(255, 215, 0, 0.05)', borderRadius: '12px', borderLeft: '4px solid var(--gold)', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
                <h3 style={{ margin: '0 0 1rem 0', color: 'var(--gold)', fontSize: '1.5rem' }}>📑 Final Export Documents Checklist</h3>
                <p style={{ color: 'var(--text-dim)', marginBottom: '1.5rem' }}>Your shipment processing will require the following finalized documents. Make sure you have all of these prepared before dispatch:</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                    {["Import Export Code (IEC)", "RCMC Certificate", "Commercial Invoice", "Packing List", "Shipping Bill", "Bill of Lading / Airway Bill", "Certificate of Origin", "Insurance Certificate"].map(doc => (
                        <div key={doc} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '6px' }}>
                            <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#111827', fontSize: '12px', fontWeight: 'bold' }}>✓</div>
                            <span>{doc}</span>
                        </div>
                    ))}
                </div>
            </div>

            <style>{`
                @keyframes slideDown {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
}
