import { useState, useRef, useEffect } from 'react';

export default function TradeBot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([{ role: 'assistant', content: 'Hi! I am TradeBot powered by Ollama tinyllama. How can I help you with your shipments today?' }]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { role: 'user', content: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const res = await fetch('http://127.0.0.1:5000/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: input })
            });
            const data = await res.json();
            if (data.success) {
                setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
            } else {
                setMessages(prev => [...prev, { role: 'assistant', content: "Error: " + data.message }]);
            }
        } catch (err) {
            setMessages(prev => [...prev, { role: 'assistant', content: "Failed to connect to the backend." }]);
        }
        setLoading(false);
    };

    return (
        <div style={{ position: 'fixed', bottom: '30px', right: '30px', zIndex: 9999, fontFamily: 'sans-serif' }}>
            {!isOpen && (
                <button 
                    onClick={() => setIsOpen(true)}
                    style={{
                        width: '65px', height: '65px', borderRadius: '50%', background: 'var(--gold)',
                        color: '#000', fontSize: '28px', border: 'none', cursor: 'pointer',
                        boxShadow: '0 6px 16px rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'transform 0.2s',
                    }}
                    onMouseOver={(e) => e.target.style.transform = 'scale(1.1)'}
                    onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
                >
                    💬
                </button>
            )}

            {isOpen && (
                <div style={{
                    width: '380px', height: '550px', background: 'var(--surface-light)', borderRadius: '16px',
                    boxShadow: '0 12px 32px rgba(0,0,0,0.8)', display: 'flex', flexDirection: 'column',
                    border: '1px solid rgba(255, 215, 0, 0.2)', overflow: 'hidden'
                }}>
                    <div style={{ background: '#1e293b', padding: '15px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                        <div>
                            <h3 style={{ margin: 0, color: 'var(--gold)', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>💬 TradeBot</h3>
                            <small style={{ color: 'var(--text-dim)' }}>Powered by Local Ollama (tinyllama)</small>
                        </div>
                        <button onClick={() => setIsOpen(false)} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', width: '30px', height: '30px', borderRadius: '50%', fontSize: '1.2rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
                    </div>

                    <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {messages.map((m, idx) => (
                            <div key={idx} style={{
                                alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                                background: m.role === 'user' ? 'var(--gold)' : '#334155',
                                color: m.role === 'user' ? '#000' : '#e2e8f0',
                                padding: '12px 18px',
                                borderRadius: m.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                                maxWidth: '85%',
                                fontSize: '0.95rem',
                                lineHeight: '1.5',
                                boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                            }}>
                                {m.content}
                            </div>
                        ))}
                        {loading && (
                            <div style={{ alignSelf: 'flex-start', background: '#334155', color: 'var(--text-dim)', padding: '12px 18px', borderRadius: '18px 18px 18px 4px', fontSize: '0.95rem' }}>
                                <span style={{ animation: 'blink 1.4s infinite alternate' }}>Thinking...</span>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <form onSubmit={handleSend} style={{ display: 'flex', padding: '15px', background: '#1e293b', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                        <input 
                            type="text" 
                            value={input} 
                            onChange={e => setInput(e.target.value)}
                            placeholder="Ask about shipments..."
                            style={{ flex: 1, padding: '12px 15px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)', color: '#fff', outline: 'none' }}
                            disabled={loading}
                        />
                        <button type="submit" style={{ marginLeft: '10px', background: 'var(--gold)', color: '#000', border: 'none', borderRadius: '8px', padding: '0 20px', cursor: 'pointer', fontWeight: 'bold' }} disabled={loading}>
                            Send
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
}
