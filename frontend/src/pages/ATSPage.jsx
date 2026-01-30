import React, { useState } from 'react';
import { checkAtsScore, getAtsHistory } from '../services/api';
import { Loader2, Upload, FileText, CheckCircle, AlertTriangle, Copy, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const ATSPage = () => {
    const [file, setFile] = useState(null);
    const [jobDescription, setJobDescription] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState(null);

    const [history, setHistory] = useState([]);

    React.useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = async () => {
        try {
            const data = await getAtsHistory();
            setHistory(data);
        } catch (error) {
            console.error("Failed to load history", error);
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files) setFile(e.target.files[0]);
    };

    const handleAnalyze = async () => {
        if (!file || !jobDescription) return;
        setIsLoading(true);
        try {
            const data = await checkAtsScore(file, jobDescription);
            setResult(data);
            loadHistory(); // Refresh history
        } catch (error) {
            alert("Analysis failed. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const copyToClipboard = () => {
        if (result?.latex_code) {
            navigator.clipboard.writeText(result.latex_code);
            alert("LaTeX Code copied to clipboard!");
        }
    };

    return (
        <div className="container" style={{ maxWidth: '1200px' }}>
            <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', color: 'var(--text-muted)', textDecoration: 'none' }}>
                <ArrowLeft size={20} /> Back to Dashboard
            </Link>

            <h1 style={{ marginBottom: '2rem' }}>ATS Resume Optimizer</h1>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 3fr', gap: '2rem' }}>

                {/* Sidebar: History */}
                <div style={{ maxHeight: '80vh', overflowY: 'auto' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                        <FileText size={20} /> Saved Reports
                    </h3>
                    {history.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No saved analyses yet.</p>}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {history.map((item) => (
                            <div
                                key={item.id}
                                onClick={() => setResult(item)}
                                style={{
                                    padding: '1rem',
                                    background: result?.id === item.id ? 'var(--primary)' : 'var(--surface)',
                                    color: result?.id === item.id ? 'white' : 'inherit',
                                    borderRadius: '0.5rem',
                                    cursor: 'pointer',
                                    border: '1px solid var(--border)'
                                }}
                            >
                                <div style={{ fontSize: '0.9rem', fontWeight: 'bold', marginBottom: '0.25rem' }}>
                                    {item.role || "Analysis"}
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', opacity: 0.8 }}>
                                    <span>{new Date(item.date).toLocaleDateString()}</span>
                                    <span style={{ fontWeight: 'bold' }}>{item.score}% Match</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    <button
                        className="btn"
                        onClick={() => { setResult(null); setFile(null); setJobDescription(''); }}
                        style={{ marginTop: '1rem', width: '100%', background: 'var(--surface)', border: '1px solid var(--border)' }}
                    >
                        <Upload size={16} style={{ marginRight: '0.5rem' }} /> New Analysis
                    </button>
                </div>

                {/* Main Content */}
                <div>
                    {!result && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                            <div className="card">
                                <h3>1. Upload Resume</h3>
                                <div
                                    style={{ border: '2px dashed var(--border)', borderRadius: '0.5rem', padding: '2rem', textAlign: 'center', cursor: 'pointer', marginTop: '1rem' }}
                                    onClick={() => document.getElementById('ats-upload').click()}
                                >
                                    <input type="file" id="ats-upload" hidden accept=".pdf,.docx,.txt" onChange={handleFileChange} />
                                    {file ? (
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: 'var(--primary)' }}>
                                            <FileText size={24} /> {file.name}
                                        </div>
                                    ) : (
                                        <div style={{ color: 'var(--text-muted)' }}>
                                            <Upload size={24} style={{ marginBottom: '0.5rem' }} />
                                            <p>Click to upload existing resume</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="card">
                                <h3>2. Paste Job Description</h3>
                                <textarea
                                    rows={8}
                                    placeholder="Paste JD here..."
                                    value={jobDescription}
                                    onChange={(e) => setJobDescription(e.target.value)}
                                    style={{ width: '100%', marginTop: '1rem', padding: '0.5rem', borderRadius: '0.5rem', border: '1px solid var(--border)', background: 'var(--background)' }}
                                />
                            </div>

                            <div style={{ gridColumn: 'span 2', textAlign: 'center' }}>
                                <button className="btn" onClick={handleAnalyze} disabled={!file || !jobDescription || isLoading} style={{ width: '300px' }}>
                                    {isLoading ? <><Loader2 className="spin" style={{ marginRight: '0.5rem' }} /> Analyzing...</> : "Run ATS Check"}
                                </button>
                            </div>
                        </div>
                    )}

                    {result && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>

                            {/* Left: Score & Keywords */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div className="card" style={{ textAlign: 'center' }}>
                                    <h3>Match Score</h3>
                                    <div style={{ fontSize: '4rem', fontWeight: 'bold', color: result.score >= 70 ? '#22c55e' : '#eab308' }}>
                                        {result.score}%
                                    </div>
                                </div>

                                <div className="card">
                                    <h3 style={{ color: '#ef4444', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <AlertTriangle size={20} /> Missing Keywords
                                    </h3>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem' }}>
                                        {result.missing_keywords?.map((kw, i) => (
                                            <span key={i} style={{ background: '#fef2f2', color: '#b91c1c', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.9rem', border: '1px solid #fca5a5' }}>
                                                {kw}
                                            </span>
                                        ))}
                                        {(!result.missing_keywords || result.missing_keywords.length === 0) && (
                                            <span style={{ color: 'var(--text-muted)' }}>Great job! No major keywords missing.</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Right: LaTeX Code */}
                            <div className="card">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                    <h3 style={{ margin: 0 }}>Optimized LaTeX Code</h3>
                                    <button onClick={copyToClipboard} className="btn" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}>
                                        <Copy size={14} style={{ marginRight: '0.5rem' }} /> Copy Code
                                    </button>
                                </div>
                                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                                    Copy this code into Overleaf or a LaTeX editor to generate your new resume.
                                </p>
                                <pre style={{
                                    background: '#1e293b',
                                    color: '#e2e8f0',
                                    padding: '1rem',
                                    borderRadius: '0.5rem',
                                    overflowX: 'auto',
                                    height: '500px',
                                    fontSize: '0.85rem',
                                    fontFamily: 'monospace'
                                }}>
                                    {result.latex_code}
                                </pre>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <style>{`
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                .spin { animation: spin 1s linear infinite; }
            `}</style>
        </div>
    );
};

export default ATSPage;
