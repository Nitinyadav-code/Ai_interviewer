import React, { useState, useEffect } from 'react';
import { getAtsHistory } from '../services/api';
import { ArrowLeft, Download, Save, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

const ResumeEditorPage = () => {
    const [latexCode, setLatexCode] = useState("");
    const [pdfUrl, setPdfUrl] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [history, setHistory] = useState([]);

    useEffect(() => {
        // Load latest latex code from history if available
        const fetchHistory = async () => {
            try {
                const data = await getAtsHistory();
                setHistory(data);
                if (data && data.length > 0) {
                    setLatexCode(data[0].latex_code);
                    compilePdf(data[0].latex_code);
                } else {
                    // Default template if no history
                    setLatexCode(DEFAULT_TEMPLATE);
                }
            } catch (error) {
                console.error("Failed to load history", error);
                setLatexCode(DEFAULT_TEMPLATE);
            }
        };
        fetchHistory();
    }, []);

    const compilePdf = (code) => {
        setIsLoading(true);
        // Using latexonline.cc public API
        // NOTE: This sends data to a third-party service.
        const encodedCode = encodeURIComponent(code);
        const url = `https://latexonline.cc/compile?text=${encodedCode}&force=true`;
        setPdfUrl(url);
        setIsLoading(false);
    };

    const handleCompile = () => {
        compilePdf(latexCode);
    };

    const handleDownloadTex = () => {
        const element = document.createElement("a");
        const file = new Blob([latexCode], { type: 'text/plain' });
        element.href = URL.createObjectURL(file);
        element.download = "resume.tex";
        document.body.appendChild(element);
        element.click();
    };

    const fixCommonErrors = () => {
        let newCode = latexCode;
        // Fix unescaped & (ampersands) that are not already escaped
        // This regex looks for & that is NOT preceded by \
        newCode = newCode.replace(/(?<!\\)&/g, '\\&');

        // Fix unescaped % (percentage) - common in "Match 90%"
        newCode = newCode.replace(/(?<!\\)%/g, '\\%');

        setLatexCode(newCode);
        alert("Applied auto-fixes for common LaTeX errors (&, %). Try refreshing now.");
    };

    return (
        <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Header */}
            <div style={{
                padding: '1rem 2rem',
                borderBottom: '1px solid var(--border)',
                background: 'var(--surface)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <Link to="/dashboard" style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
                        <ArrowLeft size={20} />
                    </Link>
                    <h2 style={{ margin: 0 }}>Resume Maker</h2>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn" onClick={fixCommonErrors} style={{ background: '#f59e0b', color: 'black' }}>
                        <span style={{ marginRight: '0.5rem' }}>🔧</span> Fix Errors
                    </button>
                    <button className="btn" onClick={handleCompile} disabled={isLoading} style={{ background: 'var(--primary)' }}>
                        <RefreshCw size={16} style={{ marginRight: '0.5rem' }} className={isLoading ? "spin" : ""} /> Refresh Preview
                    </button>
                    <button className="btn" onClick={handleDownloadTex} style={{ background: 'var(--background)', border: '1px solid var(--border)' }}>
                        <Download size={16} style={{ marginRight: '0.5rem' }} /> Download .tex
                    </button>
                </div>
            </div>

            {/* Main Split View */}
            <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

                {/* Editor */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--border)' }}>
                    <div style={{ padding: '0.5rem 1rem', background: '#1e293b', color: '#94a3b8', fontSize: '0.8rem', fontWeight: 'bold' }}>
                        LaTeX Source
                    </div>
                    <textarea
                        value={latexCode}
                        onChange={(e) => setLatexCode(e.target.value)}
                        style={{
                            flex: 1,
                            width: '100%',
                            resize: 'none',
                            padding: '1rem',
                            background: '#0f172a',
                            color: '#e2e8f0',
                            border: 'none',
                            fontFamily: 'monospace',
                            fontSize: '14px',
                            lineHeight: '1.5',
                            outline: 'none'
                        }}
                        spellCheck="false"
                    />
                </div>

                {/* Preview */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#525659' }}>
                    <div style={{ padding: '0.5rem 1rem', background: '#1e293b', color: '#94a3b8', fontSize: '0.8rem', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between' }}>
                        <span>PDF Preview</span>
                        <span>Powered by LatexOnline</span>
                    </div>
                    {pdfUrl ? (
                        <iframe
                            src={pdfUrl}
                            style={{ flex: 1, width: '100%', border: 'none' }}
                            title="PDF Preview"
                        />
                    ) : (
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#cbd5e1' }}>
                            Click "Refresh Preview" to generate PDF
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

const DEFAULT_TEMPLATE = `
\\documentclass{article}
\\begin{document}
\\section*{Hello World}
This is a blank resume template. Go to ATS Checker to generate one from your resume!
\\end{document}
`;

export default ResumeEditorPage;
