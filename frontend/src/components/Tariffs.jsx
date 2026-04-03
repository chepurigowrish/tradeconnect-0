import { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export default function Tariffs() {
    const [selectedCountry, setSelectedCountry] = useState(null);
    const [showFTAModal, setShowFTAModal] = useState(false);
    const countries = ['USA', 'Canada', 'Australia', 'France', 'UK'];

    const usaData = {
        labels: ['Textiles', 'Leather Goods', 'Jewelry', 'Rice', 'Pharmaceuticals', 'Steel Products', 'Carpets'],
        datasets: [
            {
                label: 'Average Tariff (%)',
                data: [15, 10, 9, 1, 0, 25, 7.5],
                backgroundColor: 'rgba(245, 158, 11, 0.7)',
                borderColor: 'rgba(245, 158, 11, 1)',
                borderWidth: 1,
                borderRadius: 6,
            }
        ]
    };

    const canadaData = {
        labels: ['Textiles', 'Leather Goods', 'Jewelry', 'Rice', 'Pharmaceuticals', 'Carpets', 'Engineering Goods'],
        datasets: [
            {
                label: 'Average Tariff (%)',
                data: [17, 11, 6.5, 2.5, 0, 7, 4.5],
                backgroundColor: 'rgba(239, 68, 68, 0.7)',
                borderColor: 'rgba(239, 68, 68, 1)',
                borderWidth: 1,
                borderRadius: 6,
            }
        ]
    };

    const australiaData = {
        labels: ['Textiles', 'Leather Goods', 'Jewelry', 'Rice', 'Pharmaceuticals', 'Steel Products', 'Carpets'],
        datasets: [
            {
                label: 'Average Tariff (%)',
                data: [2.5, 2.5, 2.5, 0, 0, 2.5, 2.5],
                backgroundColor: 'rgba(34, 197, 94, 0.7)',
                borderColor: 'rgba(34, 197, 94, 1)',
                borderWidth: 1,
                borderRadius: 6,
            }
        ]
    };

    const franceData = {
        labels: ['Textiles', 'Leather Goods', 'Jewelry', 'Rice', 'Pharmaceuticals', 'Steel Products', 'Carpets'],
        datasets: [
            {
                label: 'Average Tariff (%)',
                data: [11, 6.5, 3.25, 0, 0, 2.5, 7],
                backgroundColor: 'rgba(59, 130, 246, 0.7)',
                borderColor: 'rgba(59, 130, 246, 1)',
                borderWidth: 1,
                borderRadius: 6,
            }
        ]
    };

    const ukData = {
        labels: ['Textiles', 'Leather Goods', 'Jewelry', 'Rice', 'Pharmaceuticals', 'Steel Products', 'Carpets'],
        datasets: [
            {
                label: 'Average Tariff (%)',
                data: [11, 7, 3.25, 0, 0, 5, 7],
                backgroundColor: 'rgba(168, 85, 247, 0.7)',
                borderColor: 'rgba(168, 85, 247, 1)',
                borderWidth: 1,
                borderRadius: 6,
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: {
                display: false
            },
            title: {
                display: true,
                text: 'Average Tariff (%) by Product Category',
                color: '#d4d4d8',
                font: {
                    size: 16
                }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: 'rgba(255, 255, 255, 0.1)'
                },
                ticks: {
                    color: '#d4d4d8'
                }
            },
            x: {
                grid: {
                    display: false
                },
                ticks: {
                    color: '#d4d4d8',
                    maxRotation: 45,
                    minRotation: 45
                }
            }
        }
    };

    return (
        <div className="profile-card" style={{ padding: '2rem', textAlign: 'center' }}>
            <h2 style={{ color: 'var(--gold)', marginBottom: '1rem' }}>Global Tariff Information</h2>
            
            <p style={{ color: 'var(--text-dim)', marginBottom: '2rem' }}>
                Select a country below to view specific tariff and trade information.
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
                <button 
                    className="btn-gold" 
                    onClick={() => setShowFTAModal(true)}
                    style={{ padding: '0.8rem 1.5rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                    📜 View India's FTA Information
                </button>
            </div>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                {countries.map((country, idx) => (
                    <button 
                        key={idx} 
                        className={`btn-outline ${selectedCountry === country ? 'btn-primary' : ''}`}
                        style={{ 
                            padding: '1rem 2rem', 
                            fontSize: '1.1rem', 
                            minWidth: '150px',
                            background: selectedCountry === country ? 'var(--gold)' : '',
                            color: selectedCountry === country ? '#000' : ''
                        }}
                        onClick={() => setSelectedCountry(country === selectedCountry ? null : country)}
                    >
                        {country}
                    </button>
                ))}
            </div>

            {selectedCountry === 'USA' && (
                <div style={{ marginTop: '3rem', textAlign: 'left', animation: 'fadeIn 0.5s ease-in-out' }}>
                    <h3 style={{ color: 'var(--gold)', marginBottom: '1.5rem', borderBottom: '1px solid rgba(245, 158, 11, 0.2)', paddingBottom: '0.5rem' }}>
                        USA Trade Details & Insights
                    </h3>
                    
                    <div style={{ overflowX: 'auto', marginBottom: '2.5rem' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'rgba(0, 0, 0, 0.2)', borderRadius: '12px', overflow: 'hidden' }}>
                            <thead style={{ backgroundColor: 'rgba(245, 158, 11, 0.15)', color: 'var(--gold)', textAlign: 'left' }}>
                                <tr>
                                    <th style={{ padding: '1rem', borderBottom: '1px solid rgba(245, 158, 11, 0.3)' }}>Product</th>
                                    <th style={{ padding: '1rem', borderBottom: '1px solid rgba(245, 158, 11, 0.3)' }}>HS Code</th>
                                    <th style={{ padding: '1rem', borderBottom: '1px solid rgba(245, 158, 11, 0.3)' }}>US Tariff (%)</th>
                                    <th style={{ padding: '1rem', borderBottom: '1px solid rgba(245, 158, 11, 0.3)' }}>Notes</th>
                                </tr>
                            </thead>
                            <tbody>
                                {[
                                    { product: 'Textiles (Cotton garments)', hs: '6109', tariff: '10% – 20%', note: 'High duty' },
                                    { product: 'Leather goods', hs: '4203', tariff: '8% – 12%', note: 'Moderate' },
                                    { product: 'Jewelry (Gold/Imitation)', hs: '7113', tariff: '5% – 13%', note: 'Varies' },
                                    { product: 'Rice (Basmati)', hs: '1006', tariff: '0% – 2%', note: 'Low tariff' },
                                    { product: 'Pharmaceuticals', hs: '3004', tariff: '0%', note: 'Duty-free' },
                                    { product: 'Steel products', hs: '7208', tariff: '~25%', note: 'Due to trade policies' },
                                    { product: 'Carpets', hs: '5702', tariff: '6% – 9%', note: 'Medium' }
                                ].map((row, index) => (
                                    <tr key={index} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', transition: 'background 0.3s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                        <td style={{ padding: '1rem', color: '#e4e4e7' }}>{row.product}</td>
                                        <td style={{ padding: '1rem', color: '#a1a1aa' }}>{row.hs}</td>
                                        <td style={{ padding: '1rem', color: 'var(--gold)', fontWeight: 'bold' }}>{row.tariff}</td>
                                        <td style={{ padding: '1rem', color: '#a1a1aa' }}>{row.note}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'stretch' }}>
                        <div style={{ flex: '1 1 400px', backgroundColor: 'rgba(0, 0, 0, 0.2)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                            <Bar data={usaData} options={chartOptions} />
                        </div>

                        <div style={{ flex: '1 1 300px', backgroundColor: 'rgba(245, 158, 11, 0.05)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
                            <h4 style={{ color: 'var(--gold)', marginBottom: '1.5rem', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                💡 Export Recommendations
                            </h4>
                            <ul style={{ listStyleType: 'none', padding: 0, margin: 0, color: '#d4d4d8', lineHeight: '1.6' }}>
                                <li style={{ marginBottom: '1.5rem' }}>
                                    <strong style={{ color: '#4ade80', fontSize: '1.1rem' }}>Best for Export (High Margin):</strong> <br/>
                                    <strong>Pharmaceuticals</strong> (0%) and <strong>Rice</strong> (0% - 2%). Very profitable due to minimal or zero tariffs. These should be strategically prioritized.
                                </li>
                                <li style={{ marginBottom: '1.5rem' }}>
                                    <strong style={{ color: '#fbbf24', fontSize: '1.1rem' }}>Moderate Potential:</strong> <br/>
                                    <strong>Leather Goods</strong>, <strong>Carpets</strong>, and <strong>Jewelry</strong> (5% - 13%). Duties are manageable but you should evaluate exact HS codes and optimize supply chain costs.
                                </li>
                                <li>
                                    <strong style={{ color: '#f87171', fontSize: '1.1rem' }}>Tough to Export (High Barriers):</strong> <br/>
                                    <strong>Steel Products</strong> (~25%) and <strong>Textiles</strong> (10% - 20%). Unless you have exceptionally high margins to absorb duties or qualify for specific exemptions, these are challenging markets.
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            {selectedCountry === 'Canada' && (
                <div style={{ marginTop: '3rem', textAlign: 'left', animation: 'fadeIn 0.5s ease-in-out' }}>
                    <h3 style={{ color: '#ef4444', marginBottom: '1.5rem', borderBottom: '1px solid rgba(239, 68, 68, 0.2)', paddingBottom: '0.5rem' }}>
                        Canada Trade Details & Insights
                    </h3>
                    
                    <div style={{ overflowX: 'auto', marginBottom: '2.5rem' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'rgba(0, 0, 0, 0.2)', borderRadius: '12px', overflow: 'hidden' }}>
                            <thead style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', textAlign: 'left' }}>
                                <tr>
                                    <th style={{ padding: '1rem', borderBottom: '1px solid rgba(239, 68, 68, 0.3)' }}>Product</th>
                                    <th style={{ padding: '1rem', borderBottom: '1px solid rgba(239, 68, 68, 0.3)' }}>HS Code</th>
                                    <th style={{ padding: '1rem', borderBottom: '1px solid rgba(239, 68, 68, 0.3)' }}>Canada Tariff (%)</th>
                                    <th style={{ padding: '1rem', borderBottom: '1px solid rgba(239, 68, 68, 0.3)' }}>Notes</th>
                                </tr>
                            </thead>
                            <tbody>
                                {[
                                    { product: 'Textiles (Garments)', hs: '6109', tariff: '16% – 18%', note: 'High tariff' },
                                    { product: 'Leather goods', hs: '4203', tariff: '10% – 12%', note: 'Moderate' },
                                    { product: 'Jewelry', hs: '7113', tariff: '5% – 8%', note: 'Medium' },
                                    { product: 'Rice (Basmati)', hs: '1006', tariff: '0% – 5%', note: 'Low' },
                                    { product: 'Pharmaceuticals', hs: '3004', tariff: '0%', note: 'Duty-free' },
                                    { product: 'Carpets', hs: '5702', tariff: '6% – 8%', note: 'Moderate' },
                                    { product: 'Engineering goods', hs: '84xx', tariff: '0% – 9%', note: 'Varies' }
                                ].map((row, index) => (
                                    <tr key={index} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', transition: 'background 0.3s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                        <td style={{ padding: '1rem', color: '#e4e4e7' }}>{row.product}</td>
                                        <td style={{ padding: '1rem', color: '#a1a1aa' }}>{row.hs}</td>
                                        <td style={{ padding: '1rem', color: '#ef4444', fontWeight: 'bold' }}>{row.tariff}</td>
                                        <td style={{ padding: '1rem', color: '#a1a1aa' }}>{row.note}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'stretch' }}>
                        <div style={{ flex: '1 1 400px', backgroundColor: 'rgba(0, 0, 0, 0.2)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                            <Bar data={canadaData} options={chartOptions} />
                        </div>

                        <div style={{ flex: '1 1 300px', backgroundColor: 'rgba(239, 68, 68, 0.05)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                            <h4 style={{ color: '#ef4444', marginBottom: '1.5rem', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                💡 Export Recommendations
                            </h4>
                            <ul style={{ listStyleType: 'none', padding: 0, margin: 0, color: '#d4d4d8', lineHeight: '1.6' }}>
                                <li style={{ marginBottom: '1.5rem' }}>
                                    <strong style={{ color: '#4ade80', fontSize: '1.1rem' }}>Best for Export (High Margin):</strong> <br/>
                                    <strong>Pharmaceuticals</strong> (0%) and <strong>Rice</strong> (0% - 5%), along with <strong>Engineering Goods</strong>. Excellent targets with duty-free access or very low thresholds.
                                </li>
                                <li style={{ marginBottom: '1.5rem' }}>
                                    <strong style={{ color: '#fbbf24', fontSize: '1.1rem' }}>Moderate Potential:</strong> <br/>
                                    <strong>Leather Goods</strong> (10-12%), <strong>Carpets</strong>, and <strong>Jewelry</strong>. Approachable duties, but require careful cost planning to remain competitive in the region.
                                </li>
                                <li>
                                    <strong style={{ color: '#f87171', fontSize: '1.1rem' }}>Tough to Export (High Barriers):</strong> <br/>
                                    <strong>Textiles (Garments)</strong> (16% - 18%). Very high tariff walls. Avoid unless margins are substantial or specific exemptions apply.
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            {selectedCountry === 'Australia' && (
                <div style={{ marginTop: '3rem', textAlign: 'left', animation: 'fadeIn 0.5s ease-in-out' }}>
                    <h3 style={{ color: '#22c55e', marginBottom: '1.5rem', borderBottom: '1px solid rgba(34, 197, 94, 0.2)', paddingBottom: '0.5rem' }}>
                        Australia Trade Details & Insights
                    </h3>
                    
                    <div style={{ overflowX: 'auto', marginBottom: '2.5rem' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'rgba(0, 0, 0, 0.2)', borderRadius: '12px', overflow: 'hidden' }}>
                            <thead style={{ backgroundColor: 'rgba(34, 197, 94, 0.15)', color: '#22c55e', textAlign: 'left' }}>
                                <tr>
                                    <th style={{ padding: '1rem', borderBottom: '1px solid rgba(34, 197, 94, 0.3)' }}>Product</th>
                                    <th style={{ padding: '1rem', borderBottom: '1px solid rgba(34, 197, 94, 0.3)' }}>HS Code</th>
                                    <th style={{ padding: '1rem', borderBottom: '1px solid rgba(34, 197, 94, 0.3)' }}>Australia Tariff (%)</th>
                                    <th style={{ padding: '1rem', borderBottom: '1px solid rgba(34, 197, 94, 0.3)' }}>Notes</th>
                                </tr>
                            </thead>
                            <tbody>
                                {[
                                    { product: 'Textiles (Cotton garments)', hs: '6109', tariff: '0% – 5%', note: 'Reduced due to ECTA' },
                                    { product: 'Leather goods', hs: '4203', tariff: '0% – 5%', note: 'Low tariff' },
                                    { product: 'Jewelry', hs: '7113', tariff: '0% – 5%', note: 'Mostly duty-free' },
                                    { product: 'Rice (Basmati)', hs: '1006', tariff: '0%', note: 'Duty-free' },
                                    { product: 'Pharmaceuticals', hs: '3004', tariff: '0%', note: 'Duty-free' },
                                    { product: 'Steel products', hs: '7208', tariff: '0% – 5%', note: 'Low' },
                                    { product: 'Carpets', hs: '5702', tariff: '0% – 5%', note: 'Reduced' }
                                ].map((row, index) => (
                                    <tr key={index} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', transition: 'background 0.3s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                        <td style={{ padding: '1rem', color: '#e4e4e7' }}>{row.product}</td>
                                        <td style={{ padding: '1rem', color: '#a1a1aa' }}>{row.hs}</td>
                                        <td style={{ padding: '1rem', color: '#22c55e', fontWeight: 'bold' }}>{row.tariff}</td>
                                        <td style={{ padding: '1rem', color: '#a1a1aa' }}>{row.note}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'stretch' }}>
                        <div style={{ flex: '1 1 400px', backgroundColor: 'rgba(0, 0, 0, 0.2)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                            <Bar data={australiaData} options={chartOptions} />
                        </div>

                        <div style={{ flex: '1 1 300px', backgroundColor: 'rgba(34, 197, 94, 0.05)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
                            <h4 style={{ color: '#22c55e', marginBottom: '1.5rem', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                💡 Export Recommendations
                            </h4>
                            <ul style={{ listStyleType: 'none', padding: 0, margin: 0, color: '#d4d4d8', lineHeight: '1.6' }}>
                                <li style={{ marginBottom: '1.5rem' }}>
                                    <strong style={{ color: '#4ade80', fontSize: '1.1rem' }}>Incredible Opportunity (High Margin):</strong> <br/>
                                    <strong>Pharmaceuticals</strong> (0%) and <strong>Rice</strong> (0%). You have 100% duty-free access for these goods. Highly profitable!
                                </li>
                                <li style={{ marginBottom: '1.5rem' }}>
                                    <strong style={{ color: '#fbbf24', fontSize: '1.1rem' }}>Strong Trade Access:</strong> <br/>
                                    Unlike other regions, <strong>Textiles</strong>, <strong>Leather Goods</strong>, <strong>Jewelry</strong>, <strong>Carpets</strong>, and <strong>Steel Products</strong> are capped at very low 0-5% duties due to the ECTA. 
                                </li>
                                <li>
                                    <strong style={{ color: '#2dd4bf', fontSize: '1.1rem' }}>Overall Assessment:</strong> <br/>
                                    The Australian market represents one of the most accessible and favorable global destinations for all your categories. Maximizing exports here should be a primary strategy.
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            {selectedCountry === 'France' && (
                <div style={{ marginTop: '3rem', textAlign: 'left', animation: 'fadeIn 0.5s ease-in-out' }}>
                    <h3 style={{ color: '#3b82f6', marginBottom: '1.5rem', borderBottom: '1px solid rgba(59, 130, 246, 0.2)', paddingBottom: '0.5rem' }}>
                        France Trade Details & Insights
                    </h3>
                    
                    <div style={{ overflowX: 'auto', marginBottom: '2.5rem' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'rgba(0, 0, 0, 0.2)', borderRadius: '12px', overflow: 'hidden' }}>
                            <thead style={{ backgroundColor: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', textAlign: 'left' }}>
                                <tr>
                                    <th style={{ padding: '1rem', borderBottom: '1px solid rgba(59, 130, 246, 0.3)' }}>Product</th>
                                    <th style={{ padding: '1rem', borderBottom: '1px solid rgba(59, 130, 246, 0.3)' }}>HS Code</th>
                                    <th style={{ padding: '1rem', borderBottom: '1px solid rgba(59, 130, 246, 0.3)' }}>France Tariff (%)</th>
                                    <th style={{ padding: '1rem', borderBottom: '1px solid rgba(59, 130, 246, 0.3)' }}>Notes</th>
                                </tr>
                            </thead>
                            <tbody>
                                {[
                                    { product: 'Textiles (Cotton garments)', hs: '6109', tariff: '10% – 12%', note: 'Moderate' },
                                    { product: 'Leather goods', hs: '4203', tariff: '4% – 9%', note: 'Medium' },
                                    { product: 'Jewelry', hs: '7113', tariff: '2.5% – 4%', note: 'Low' },
                                    { product: 'Rice (Basmati)', hs: '1006', tariff: '0%', note: 'Duty-free (special quota rules)' },
                                    { product: 'Pharmaceuticals', hs: '3004', tariff: '0%', note: 'Duty-free' },
                                    { product: 'Steel products', hs: '7208', tariff: '0% – 5%', note: 'Moderate' },
                                    { product: 'Carpets', hs: '5702', tariff: '6% – 8%', note: 'Medium' }
                                ].map((row, index) => (
                                    <tr key={index} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', transition: 'background 0.3s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                        <td style={{ padding: '1rem', color: '#e4e4e7' }}>{row.product}</td>
                                        <td style={{ padding: '1rem', color: '#a1a1aa' }}>{row.hs}</td>
                                        <td style={{ padding: '1rem', color: '#3b82f6', fontWeight: 'bold' }}>{row.tariff}</td>
                                        <td style={{ padding: '1rem', color: '#a1a1aa' }}>{row.note}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'stretch' }}>
                        <div style={{ flex: '1 1 400px', backgroundColor: 'rgba(0, 0, 0, 0.2)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                            <Bar data={franceData} options={chartOptions} />
                        </div>

                        <div style={{ flex: '1 1 300px', backgroundColor: 'rgba(59, 130, 246, 0.05)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                            <h4 style={{ color: '#3b82f6', marginBottom: '1.5rem', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                💡 Export Recommendations
                            </h4>
                            <ul style={{ listStyleType: 'none', padding: 0, margin: 0, color: '#d4d4d8', lineHeight: '1.6' }}>
                                <li style={{ marginBottom: '1.5rem' }}>
                                    <strong style={{ color: '#4ade80', fontSize: '1.1rem' }}>Best for Export (High Margin):</strong> <br/>
                                    <strong>Pharmaceuticals</strong> (0%) and <strong>Rice</strong> (0%). Gaining duty-free entry into France offers a gateway to the broader European Union! (Note: Rice has quota limits).
                                </li>
                                <li style={{ marginBottom: '1.5rem' }}>
                                    <strong style={{ color: '#fbbf24', fontSize: '1.1rem' }}>Moderate Potential:</strong> <br/>
                                    <strong>Jewelry</strong> (2.5-4%), <strong>Steel</strong> (0-5%), <strong>Leather</strong> (4-9%), and <strong>Carpets</strong> (6-8%). These represent reasonable market access with manageable baselines.
                                </li>
                                <li>
                                    <strong style={{ color: '#f87171', fontSize: '1.1rem' }}>Tougher to Export:</strong> <br/>
                                    <strong>Textiles (Cotton garments)</strong> (10% - 12%). A standard barrier for Europe, manageable if margins are high, but presents the biggest relative challenge here.
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            {selectedCountry === 'UK' && (
                <div style={{ marginTop: '3rem', textAlign: 'left', animation: 'fadeIn 0.5s ease-in-out' }}>
                    <h3 style={{ color: '#a855f7', marginBottom: '1.5rem', borderBottom: '1px solid rgba(168, 85, 247, 0.2)', paddingBottom: '0.5rem' }}>
                        UK Trade Details & Insights
                    </h3>
                    
                    <div style={{ overflowX: 'auto', marginBottom: '2.5rem' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'rgba(0, 0, 0, 0.2)', borderRadius: '12px', overflow: 'hidden' }}>
                            <thead style={{ backgroundColor: 'rgba(168, 85, 247, 0.15)', color: '#a855f7', textAlign: 'left' }}>
                                <tr>
                                    <th style={{ padding: '1rem', borderBottom: '1px solid rgba(168, 85, 247, 0.3)' }}>Product</th>
                                    <th style={{ padding: '1rem', borderBottom: '1px solid rgba(168, 85, 247, 0.3)' }}>HS Code</th>
                                    <th style={{ padding: '1rem', borderBottom: '1px solid rgba(168, 85, 247, 0.3)' }}>UK Tariff (%)</th>
                                    <th style={{ padding: '1rem', borderBottom: '1px solid rgba(168, 85, 247, 0.3)' }}>Notes</th>
                                </tr>
                            </thead>
                            <tbody>
                                {[
                                    { product: 'Textiles (Cotton garments)', hs: '6109', tariff: '10% – 12%', note: 'Moderate' },
                                    { product: 'Leather goods', hs: '4203', tariff: '6% – 8%', note: 'Medium' },
                                    { product: 'Jewelry', hs: '7113', tariff: '2.5% – 4%', note: 'Low' },
                                    { product: 'Rice (Basmati)', hs: '1006', tariff: '0%', note: 'Duty-free' },
                                    { product: 'Pharmaceuticals', hs: '3004', tariff: '0%', note: 'Duty-free' },
                                    { product: 'Steel products', hs: '7208', tariff: '0% – 10%', note: 'Varies' },
                                    { product: 'Carpets', hs: '5702', tariff: '6% – 8%', note: 'Medium' }
                                ].map((row, index) => (
                                    <tr key={index} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', transition: 'background 0.3s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                        <td style={{ padding: '1rem', color: '#e4e4e7' }}>{row.product}</td>
                                        <td style={{ padding: '1rem', color: '#a1a1aa' }}>{row.hs}</td>
                                        <td style={{ padding: '1rem', color: '#a855f7', fontWeight: 'bold' }}>{row.tariff}</td>
                                        <td style={{ padding: '1rem', color: '#a1a1aa' }}>{row.note}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'stretch' }}>
                        <div style={{ flex: '1 1 400px', backgroundColor: 'rgba(0, 0, 0, 0.2)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                            <Bar data={ukData} options={chartOptions} />
                        </div>

                        <div style={{ flex: '1 1 300px', backgroundColor: 'rgba(168, 85, 247, 0.05)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(168, 85, 247, 0.2)' }}>
                            <h4 style={{ color: '#a855f7', marginBottom: '1.5rem', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                💡 Export Recommendations
                            </h4>
                            <ul style={{ listStyleType: 'none', padding: 0, margin: 0, color: '#d4d4d8', lineHeight: '1.6' }}>
                                <li style={{ marginBottom: '1.5rem' }}>
                                    <strong style={{ color: '#4ade80', fontSize: '1.1rem' }}>Best for Export (High Margin):</strong> <br/>
                                    <strong>Pharmaceuticals</strong> (0%) and <strong>Rice</strong> (0%). Just like France, obtaining duty-free status in these sectors gives an immense margin advantage. Prioritize these areas immediately.
                                </li>
                                <li style={{ marginBottom: '1.5rem' }}>
                                    <strong style={{ color: '#fbbf24', fontSize: '1.1rem' }}>Moderate Potential:</strong> <br/>
                                    <strong>Jewelry</strong> (2.5-4%), <strong>Leather Goods</strong> (6-8%), <strong>Carpets</strong> (6-8%), and <strong>Steel</strong> (Varies vastly 0-10%). Great opportunity, but Steel exports require careful attention to exact sub-codes to prevent unexpected tariffs. 
                                </li>
                                <li>
                                    <strong style={{ color: '#f87171', fontSize: '1.1rem' }}>Tougher to Export:</strong> <br/>
                                    <strong>Textiles (Cotton garments)</strong> (10% - 12%). This tracks with EU standard baselines, meaning garments remain somewhat restrictive to import cleanly. 
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            )}
            
            {showFTAModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 1000,
                    display: 'flex', justifyContent: 'center', alignItems: 'center',
                    padding: '2rem'
                }}>
                    <div style={{
                        backgroundColor: '#18181b', borderRadius: '12px', padding: '2.5rem',
                        maxWidth: '900px', width: '100%', maxHeight: '85vh', overflowY: 'auto',
                        border: '1px solid rgba(245, 158, 11, 0.5)',
                        animation: 'fadeIn 0.3s ease-in-out',
                        textAlign: 'left', position: 'relative'
                    }}>
                        <button 
                            onClick={() => setShowFTAModal(false)}
                            style={{
                                position: 'absolute', top: '1.5rem', right: '1.5rem',
                                background: 'transparent', border: 'none', color: '#a1a1aa',
                                fontSize: '1.5rem', cursor: 'pointer'
                            }}
                        >
                            ✕
                        </button>

                        <h2 style={{ color: 'var(--gold)', marginBottom: '1.5rem', borderBottom: '1px solid rgba(245, 158, 11, 0.2)', paddingBottom: '0.5rem' }}>
                            India's Free Trade Agreements (FTAs) Overview
                        </h2>

                        <div style={{ color: '#d4d4d8', lineHeight: '1.7', fontSize: '1.05rem' }}>
                            {/* Visualizations Container */}
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', marginBottom: '2.5rem' }}>
                                
                                {/* Chart: FTAs by Region */}
                                <div style={{ flex: '1 1 300px', backgroundColor: 'rgba(0,0,0,0.3)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                    <h3 style={{ color: '#e4e4e7', marginBottom: '1rem', textAlign: 'center', fontSize: '1.1rem' }}>Active FTAs by Region</h3>
                                    <div style={{ width: '100%', maxWidth: '280px', margin: '0 auto' }}>
                                        <Doughnut 
                                            data={{
                                                labels: ['Asia-Pacific', 'ASEAN', 'Middle East', 'Europe', 'Africa/Others'],
                                                datasets: [{
                                                    data: [3, 3, 1, 1, 1],
                                                    backgroundColor: [
                                                        'rgba(59, 130, 246, 0.8)', // Blue
                                                        'rgba(34, 197, 94, 0.8)',  // Green
                                                        'rgba(245, 158, 11, 0.8)', // Amber
                                                        'rgba(168, 85, 247, 0.8)', // Purple
                                                        'rgba(239, 68, 68, 0.8)'   // Red
                                                    ],
                                                    borderColor: 'transparent'
                                                }]
                                            }}
                                            options={{
                                                plugins: {
                                                    legend: { position: 'bottom', labels: { color: '#d4d4d8' } }
                                                }
                                            }}
                                        />
                                    </div>
                                </div>

                                {/* Summary Dashboard Cards */}
                                <div style={{ flex: '2 1 400px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', padding: '1.5rem', borderRadius: '12px', borderLeft: '4px solid #3b82f6', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                        <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#60a5fa' }}>13+</span>
                                        <span style={{ color: '#d4d4d8' }}>Active Agreements</span>
                                    </div>
                                    <div style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', padding: '1.5rem', borderRadius: '12px', borderLeft: '4px solid #f59e0b', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                        <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#fbbf24' }}>3</span>
                                        <span style={{ color: '#d4d4d8' }}>Under Negotiation (UK, EU, Canada)</span>
                                    </div>
                                    <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', padding: '1.5rem', borderRadius: '12px', borderLeft: '4px solid #ef4444', gridColumn: 'span 2' }}>
                                        <h4 style={{ color: '#f87171', margin: '0 0 0.5rem 0' }}>Strategic Shift: RCEP Opt-Out</h4>
                                        <p style={{ margin: 0, fontSize: '0.95rem' }}>India withdrew from the Regional Comprehensive Economic Partnership (2019) to shield domestic industries from import surges, shifting focus entirely to bilateral CEPAs with developed nations.</p>
                                    </div>
                                </div>
                            </div>

                            {/* Timeline / Visual Grid of Agreements */}
                            <h3 style={{ color: '#e4e4e7', marginBottom: '1.5rem' }}>Landmark Agreements Timeline</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
                                {[
                                    { country: 'Singapore', year: 2005, type: 'CECA', highlight: 'FDI integration gateway', color: '#ef4444' },
                                    { country: 'South Korea', year: 2010, type: 'CEPA', highlight: 'Electronics & Automotive', color: '#3b82f6' },
                                    { country: 'Japan', year: 2011, type: 'CEPA', highlight: 'IT & industrial goods access', color: '#f59e0b' },
                                    { country: 'ASEAN', year: 2014, type: 'FTA', highlight: 'Act East broad concessions', color: '#22c55e' },
                                    { country: 'UAE', year: 2022, type: 'CEPA', highlight: '90% zero-duty in 88 days', color: '#a855f7' },
                                    { country: 'Australia', year: 2022, type: 'ECTA', highlight: '96% exports zero-duty', color: '#06b6d4' },
                                    { country: 'EFTA Europe', year: 2024, type: 'TEPA', highlight: '$100B investment pledge', color: '#f43f5e' }
                                ].map((fta, i) => (
                                    <div key={i} style={{ 
                                        backgroundColor: 'rgba(255,255,255,0.03)', 
                                        padding: '1.2rem', 
                                        borderRadius: '8px', 
                                        borderTop: `3px solid ${fta.color}`,
                                        position: 'relative'
                                    }}>
                                        <span style={{ position: 'absolute', top: '10px', right: '10px', fontSize: '0.8rem', color: '#a1a1aa', fontWeight: 'bold' }}>{fta.year}</span>
                                        <h4 style={{ margin: '0 0 0.5rem 0', color: fta.color, fontSize: '1.1rem' }}>{fta.country}</h4>
                                        <span style={{ display: 'inline-block', backgroundColor: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem', marginBottom: '0.8rem', color: '#fff' }}>{fta.type}</span>
                                        <p style={{ margin: 0, fontSize: '0.9rem', color: '#a1a1aa' }}>{fta.highlight}</p>
                                    </div>
                                ))}
                            </div>

                            <div style={{ backgroundColor: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.2)', padding: '1.5rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                <div style={{ fontSize: '3rem' }}>🧠</div>
                                <div>
                                    <h4 style={{ color: 'var(--gold)', margin: '0 0 0.5rem 0' }}>Memory Trick: "JAWS UAE"</h4>
                                    <p style={{ margin: 0, color: '#d4d4d8' }}>
                                        <strong>J</strong>apan • <strong>A</strong>ustralia • <strong>W</strong>ealthy EFTA • <strong>S</strong>outh Korea • <strong>UAE</strong>
                                    </p>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
