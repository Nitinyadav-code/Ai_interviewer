import React, { useState } from 'react';
import { uploadResume, generateQuestions } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, ArrowRight, Loader2 } from 'lucide-react';

const SetupPage = () => {
    const [file, setFile] = useState(null);
    const [jobDescription, setJobDescription] = useState('');
    const [interviewType, setInterviewType] = useState('Technical Interview');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleFileChange = async (e) => {
        if (e.target.files) {
            setFile(e.target.files[0]);
        }
    };

    const handleStartInterview = async () => {
        if (!file || !jobDescription) return;

        setIsLoading(true);
        try {
            // 1. Upload Resume
            const resumeResponse = await uploadResume(file);
            const resumeText = resumeResponse.text;

            // 2. Generate Questions
            const questionsResponse = await generateQuestions(resumeText, jobDescription, interviewType);

            // 3. Navigate to Interview
            navigate('/interview', {
                state: {
                    questions: questionsResponse.questions,
                    resumeText,
                    jobDescription
                }
            });
        } catch (error) {
            console.error("Setup failed:", error);
            alert("Failed to start interview. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '600px' }}>
            <div style={{ textAlign: 'center' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>AI Interview Taker</h1>
                <p style={{ color: 'var(--text-muted)' }}>Upload your resume and the job description to get started.</p>
            </div>

            <div className="card">
                <div style={{ marginBottom: '1.5rem' }}>
                    <label>Interview Type</label>
                    <select
                        value={interviewType}
                        onChange={(e) => setInterviewType(e.target.value)}
                        style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', marginTop: '0.5rem' }}
                    >
                        <option value="Technical Interview">Technical Interview</option>
                        <option value="Managerial / Tech-Manager Round">Managerial / Tech-Manager Round</option>
                        <option value="HR Interview Round">HR Interview Round</option>
                    </select>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                    <label>Upload Resume (PDF/DOCX/TXT)</label>
                    <div
                        style={{ border: '2px dashed var(--border)', borderRadius: '0.5rem', padding: '2rem', textAlign: 'center', cursor: 'pointer', marginTop: '0.5rem' }}
                        onClick={() => document.getElementById('resume-upload').click()}
                    >
                        <input
                            type="file"
                            id="resume-upload"
                            hidden
                            accept=".pdf,.docx,.txt"
                            onChange={handleFileChange}
                        />
                        {file ? (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: 'var(--primary)' }}>
                                <FileText size={24} />
                                <span>{file.name}</span>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
                                <Upload size={24} />
                                <span>Click to upload resume</span>
                            </div>
                        )}
                    </div>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                    <label>Job Description</label>
                    <textarea
                        rows={6}
                        placeholder="Paste the job description here..."
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                    />
                </div>

                <button
                    className="btn"
                    style={{ width: '100%' }}
                    onClick={handleStartInterview}
                    disabled={!file || !jobDescription || isLoading}
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="spin" size={20} style={{ marginRight: '0.5rem', animation: 'spin 1s linear infinite' }} />
                            Analyzing...
                        </>
                    ) : (
                        <>
                            Start Interview
                            <ArrowRight size={20} style={{ marginLeft: '0.5rem' }} />
                        </>
                    )}
                </button>
                <style>{`
                    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                `}</style>
            </div>
        </div>
    );
};

export default SetupPage;
