import React, { useEffect, useState, useContext } from 'react';
import { getHistory } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, Plus, LogOut, TrendingUp, History, FileText } from 'lucide-react';


const DashboardPage = () => {
    const [history, setHistory] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const { logout } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const data = await getHistory();
                setHistory(data);
            } catch (error) {
                console.error("Failed to fetch history", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Calculate Average Score
    const averageScore = history.length > 0
        ? Math.round(history.reduce((acc, curr) => acc + curr.score, 0) / history.length)
        : 0;

    return (
        <div className="container" style={{ maxWidth: '1000px' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ marginBottom: '0.5rem' }}>Your Dashboard</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Welcome back! You have completed {history.length} interviews.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <Link to="/ats-check" className="btn" style={{ background: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <FileText size={20} /> ATS Check
                    </Link>
                    <Link to="/resume-editor" className="btn" style={{ background: '#0ea5e9', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <FileText size={20} /> Resume Maker
                    </Link>
                    <Link to="/setup" className="btn" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Plus size={20} /> New Interview
                    </Link>
                    <button onClick={handleLogout} className="btn" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                        <LogOut size={20} />
                    </button>
                </div>
            </div>

            {isLoading ? (
                <div style={{ textAlign: 'center', padding: '4rem' }}>
                    <Loader2 className="spin" size={32} />
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>

                    {/* Left Col: Stats */}
                    <div className="card" style={{ height: 'fit-content' }}>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <TrendingUp size={20} color="var(--primary)" /> Performance
                        </h3>
                        <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                            <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--primary)' }}>{averageScore}</div>
                            <div style={{ color: 'var(--text-muted)' }}>Average Score</div>
                        </div>
                        <div style={{ marginTop: '1rem' }}>
                            <small style={{ color: 'var(--text-muted)' }}>Recent Trend:</small>
                            <div style={{ display: 'flex', gap: '4px', alignItems: 'flex-end', height: '60px', marginTop: '0.5rem' }}>
                                {history.slice(0, 10).reverse().map((item, i) => (
                                    <div key={i} style={{
                                        width: '100%',
                                        background: 'var(--primary)',
                                        height: `${item.score}%`,
                                        opacity: 0.5 + (i / 10) * 0.5,
                                        borderRadius: '2px'
                                    }} title={`Score: ${item.score}`} />
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Col: History List */}
                    <div className="card">
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                            <History size={20} color="var(--text-muted)" /> Recent Interviews
                        </h3>

                        {history.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                                No interviews yet. Start your first one!
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {history.map((item) => (
                                    <Link to={`/report/${item.id}`} key={item.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                                        <div style={{
                                            padding: '1rem',
                                            borderRadius: '0.5rem',
                                            background: 'var(--background)',
                                            border: '1px solid var(--border)',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            cursor: 'pointer',
                                            transition: 'transform 0.2s'
                                        }}
                                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                                        >
                                            <div>
                                                <div style={{ fontWeight: 'bold' }}>{item.role || "Technical Role"}</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(item.date).toLocaleDateString()}</div>
                                            </div>
                                            <div style={{ textAlign: 'right' }}>
                                                <div style={{ fontWeight: 'bold', color: item.score >= 70 ? '#22c55e' : '#eab308' }}>
                                                    {item.score}/100
                                                </div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.recommendation}</div>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
            <style>{`
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                .spin { animation: spin 1s linear infinite; }
            `}</style>
        </div>
    );
};

export default DashboardPage;
