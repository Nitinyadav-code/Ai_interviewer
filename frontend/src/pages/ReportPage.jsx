import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getInterviewDetail } from '../services/api';
import { Award, ThumbsUp, ThumbsDown, ArrowLeft, Loader2, Calendar } from 'lucide-react';

const ReportPage = () => {
    const { id } = useParams();
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const data = await getInterviewDetail(id);
                setReport(data);
            } catch (error) {
                console.error("Failed to load report", error);
            } finally {
                setLoading(false);
            }
        };
        fetchReport();
    }, [id]);

    if (loading) {
        return (
            <div className="container" style={{ textAlign: 'center', marginTop: '4rem' }}>
                <Loader2 size={48} className="spin" color="var(--primary)" />
                <p>Loading Report...</p>
                <style>{`
                    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                    .spin { animation: spin 1s linear infinite; }
                `}</style>
            </div>
        );
    }

    if (!report) {
        return (
            <div className="container" style={{ textAlign: 'center', marginTop: '4rem' }}>
                <h2>Report not found</h2>
                <Link to="/dashboard" className="btn">Back to Dashboard</Link>
            </div>
        );
    }

    return (
        <div className="container" style={{ maxWidth: '800px' }}>
            <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', color: 'var(--text-muted)', textDecoration: 'none' }}>
                <ArrowLeft size={20} /> Back to Dashboard
            </Link>

            <div className="card">
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <Award size={64} color="#eab308" style={{ margin: '0 auto 1rem' }} />
                    <h1 style={{ marginBottom: '0.5rem' }}>Interview Report</h1>
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        <Calendar size={16} /> {new Date(report.date).toLocaleDateString()} at {new Date(report.date).toLocaleTimeString()}
                    </div>

                    <div style={{ marginTop: '2rem' }}>
                        <div style={{ fontSize: '3.5rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                            {report.score}/100
                        </div>
                        <span style={{ padding: '0.5rem 1rem', borderRadius: '1rem', background: 'var(--surface)', fontWeight: 'bold', border: '1px solid var(--border)' }}>
                            Recommendation: {report.recommendation}
                        </span>
                    </div>
                </div>

                <div style={{ background: 'var(--background)', padding: '1.5rem', borderRadius: '0.5rem', marginBottom: '1.5rem' }}>
                    <h3 style={{ marginTop: 0 }}>Executive Summary</h3>
                    <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>{report.summary}</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                    <div>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#22c55e' }}>
                            <ThumbsUp size={20} /> Strengths
                        </h3>
                        <ul style={{ color: 'var(--text-muted)', paddingLeft: '1.2rem' }}>
                            {report.strengths?.map((point, i) => <li key={i} style={{ marginBottom: '0.5rem' }}>{point}</li>)}
                        </ul>
                    </div>
                    <div>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ef4444' }}>
                            <ThumbsDown size={20} /> Areas for Improvement
                        </h3>
                        <ul style={{ color: 'var(--text-muted)', paddingLeft: '1.2rem' }}>
                            {report.weaknesses?.map((point, i) => <li key={i} style={{ marginBottom: '0.5rem' }}>{point}</li>)}
                        </ul>
                    </div>
                </div>

                {/* Optional: Show Transcript Accordion or List if desired later */}
            </div>
        </div>
    );
};

export default ReportPage;
