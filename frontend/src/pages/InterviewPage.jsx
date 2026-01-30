import React, { useState, useEffect, useRef } from 'react';
import { useLocation, Link } from 'react-router-dom';
import MediaControls from '../components/MediaControls';
import { evaluateInterview } from '../services/api';
import { ArrowLeft, ArrowRight, CheckCircle, Volume2, Loader2, Award, ThumbsUp, ThumbsDown, AlertTriangle } from 'lucide-react';

const InterviewPage = () => {
    const location = useLocation();
    const { questions = [], resumeText, jobDescription } = location.state || {};

    // State
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [stream, setStream] = useState(null);
    const [isInterviewStarted, setIsInterviewStarted] = useState(false);
    const [isCompleted, setIsCompleted] = useState(false);
    const [isAiSpeaking, setIsAiSpeaking] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [recognition, setRecognition] = useState(null);

    // Q&A Collection
    const [qaList, setQaList] = useState([]); // [{question, answer}]
    const [evaluation, setEvaluation] = useState(null);
    const [isEvaluating, setIsEvaluating] = useState(false);

    // Proctoring
    const [tabSwitches, setTabSwitches] = useState(0);

    // 1. Initialize Media (Cam/Mic) & Speech Recognition
    useEffect(() => {
        const getMedia = async () => {
            try {
                const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                setStream(mediaStream);
            } catch (err) {
                console.error("Error accessing media devices.", err);
                alert("Please allow camera and microphone access to continue.");
            }
        };
        getMedia();

        // Browser STT Setup
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recognizer = new SpeechRecognition();
            recognizer.continuous = true;
            recognizer.interimResults = true;
            recognizer.lang = 'en-US';

            recognizer.onresult = (event) => {
                let finalTranscript = '';
                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript + ' ';
                    }
                }
                if (finalTranscript) {
                    setTranscript(prev => prev + finalTranscript);
                }
            };

            recognizer.onerror = (event) => {
                console.error("Speech recognition error", event.error);
                if (event.error === 'not-allowed') {
                    setIsListening(false);
                }
            };

            setRecognition(recognizer);
        } else {
            console.warn("Browser does not support Speech Recognition");
        }

        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
            window.speechSynthesis.cancel();
        };
    }, []);

    // 2. Handle Question Changes (Speak Question)
    useEffect(() => {
        if (questions.length > 0 && !isCompleted && isInterviewStarted) {
            speakQuestion(questions[currentQuestionIndex]);
        }
    }, [currentQuestionIndex, isInterviewStarted, questions]);

    const speakQuestion = (text) => {
        window.speechSynthesis.cancel();

        // Stop listening while AI speaks
        if (recognition) {
            try { recognition.stop(); } catch (e) { }
            setIsListening(false);
        }

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;

        utterance.onstart = () => setIsAiSpeaking(true);
        utterance.onend = () => {
            setIsAiSpeaking(false);
            startListening(); // Auto-start listening after AI finishes
        };

        window.speechSynthesis.speak(utterance);
    };

    const startListening = () => {
        if (recognition) {
            try {
                recognition.start();
                setIsListening(true);
            } catch (e) {
                console.log("Recognition already active");
            }
        }
    };

    const stopListening = () => {
        if (recognition) {
            try { recognition.stop(); } catch (e) { }
            setIsListening(false);
        }
    };

    const toggleVideo = (enabled) => {
        if (stream) {
            stream.getVideoTracks().forEach(track => track.enabled = enabled);
        }
    };

    const toggleAudio = (enabled) => {
        if (stream) {
            stream.getAudioTracks().forEach(track => track.enabled = enabled);
        }
    };

    const handleNext = async () => {
        window.speechSynthesis.cancel();
        stopListening();

        // Save current answer
        const currentQ = questions[currentQuestionIndex];
        const currentA = transcript || "(No answer provided)";

        const newQaList = [...qaList, { question: currentQ, answer: currentA }];
        setQaList(newQaList);
        setTranscript(''); // Reset transcript

        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        } else {
            // Finish Interview
            setIsCompleted(true);
            // Exit fullscreen if active
            if (document.fullscreenElement) {
                document.exitFullscreen().catch(err => console.log(err));
            }
            await submitEvaluation(newQaList);
        }
    };

    const submitEvaluation = async (finalQaList) => {
        setIsEvaluating(true);
        try {
            const result = await evaluateInterview(jobDescription, finalQaList);
            setEvaluation(result);
        } catch (error) {
            console.error("Evaluation failed:", error);
            alert("Failed to evaluate interview. Please try again.");
        } finally {
            setIsEvaluating(false);
        }
    };

    // Proctoring Logic
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden && isInterviewStarted && !isCompleted) {
                setTabSwitches(prev => {
                    const newVal = prev + 1;
                    alert(`WARNING: You have switched tabs! This is recorded. (Count: ${newVal})`);
                    return newVal;
                });
            }
        };

        const handleFullscreenChange = () => {
            if (!document.fullscreenElement && isInterviewStarted && !isCompleted) {
                // alert("WARNING: You must stay in fullscreen mode during the interview.");
            }
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);
        document.addEventListener("fullscreenchange", handleFullscreenChange);

        return () => {
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            document.removeEventListener("fullscreenchange", handleFullscreenChange);
        };
    }, [isInterviewStarted, isCompleted]);

    const enterFullscreen = () => {
        const elem = document.documentElement;
        if (elem.requestFullscreen) {
            elem.requestFullscreen().catch(err => console.log(err));
        }
    };

    const handleStart = () => {
        setIsInterviewStarted(true);
        enterFullscreen();
    };

    // -- RENDER STATES --

    if (questions.length === 0) {
        return (
            <div className="container">
                <div className="card" style={{ textAlign: 'center' }}>
                    <h2>No interview data found.</h2>
                    <Link to="/" className="btn">Go Back</Link>
                </div>
            </div>
        )
    }

    if (isCompleted) {
        return (
            <div className="container" style={{ textAlign: 'center', maxWidth: '800px' }}>
                <div className="card">
                    {!evaluation && isEvaluating && (
                        <div style={{ padding: '3rem' }}>
                            <Loader2 size={48} className="spin" color="var(--primary)" style={{ margin: '0 auto 1rem' }} />
                            <h2>Analyzing your performance...</h2>
                            <p style={{ color: 'var(--text-muted)' }}>Our AI is scoring your answers against the job description.</p>
                        </div>
                    )}

                    {!evaluation && !isEvaluating && (
                        <div style={{ padding: '3rem' }}>
                            <AlertTriangle size={48} color="#ef4444" style={{ margin: '0 auto 1rem' }} />
                            <h2>Evaluation Failed</h2>
                            <p style={{ color: 'var(--text-muted)' }}>Could not retrieve report.</p>
                            <Link to="/" className="btn" style={{ marginTop: '1rem' }}>Back to Home</Link>
                        </div>
                    )}

                    {evaluation && (
                        <div style={{ textAlign: 'left' }}>
                            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                                <Award size={64} color="#eab308" style={{ margin: '0 auto 1rem' }} />
                                <h1>Interview Report</h1>
                                <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                                    {evaluation.score}/100
                                </div>
                                <span style={{ padding: '0.5rem 1rem', borderRadius: '1rem', background: 'var(--surface)', fontWeight: 'bold', border: '1px solid var(--border)' }}>
                                    Recommendation: {evaluation.recommendation}
                                </span>
                            </div>

                            {tabSwitches > 0 && (
                                <div style={{ background: '#fef2f2', border: '1px solid #ef4444', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', color: '#b91c1c' }}>
                                    <AlertTriangle size={24} />
                                    <div>
                                        <strong>Proctoring Alert:</strong> {tabSwitches} Tab Switches detected during the interview.
                                    </div>
                                </div>
                            )}

                            <div style={{ background: 'var(--background)', padding: '1.5rem', borderRadius: '0.5rem', marginBottom: '1.5rem' }}>
                                <h3 style={{ marginTop: 0 }}>Executive Summary</h3>
                                <p style={{ color: 'var(--text-muted)' }}>{evaluation.summary}</p>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                                <div>
                                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#22c55e' }}>
                                        <ThumbsUp size={20} /> Strengths
                                    </h3>
                                    <ul style={{ color: 'var(--text-muted)' }}>
                                        {evaluation.strengths?.map((point, i) => <li key={i}>{point}</li>)}
                                    </ul>
                                </div>
                                <div>
                                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ef4444' }}>
                                        <ThumbsDown size={20} /> Areas for Improvement
                                    </h3>
                                    <ul style={{ color: 'var(--text-muted)' }}>
                                        {evaluation.weaknesses?.map((point, i) => <li key={i}>{point}</li>)}
                                    </ul>
                                </div>
                            </div>

                            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                                <Link to="/" className="btn">Start New Interview</Link>
                            </div>
                        </div>
                    )}
                </div>
                <style>{`
                    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                    .spin { animation: spin 1s linear infinite; }
                `}</style>
            </div>
        );
    }

    return (
        <div className="container" style={{ maxWidth: '1000px', display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>

            {/* Left: AI/Question Area */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '600px', position: 'relative' }}>
                <div style={{ position: 'absolute', top: '1rem', left: '1rem' }}>
                    {!isInterviewStarted && (
                        <div style={{ padding: '0.5rem 1rem', background: '#eab308', color: 'black', borderRadius: '0.5rem', fontSize: '0.875rem' }}>
                            Waiting to start...
                        </div>
                    )}
                    {isAiSpeaking && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: 'var(--primary)', borderRadius: '0.5rem', fontSize: '0.875rem' }}>
                            <Volume2 size={16} className="spin" /> AI Speaking...
                        </div>
                    )}
                </div>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: 'bold', color: 'var(--primary)', marginBottom: '1rem' }}>
                        QUESTION {currentQuestionIndex + 1} OF {questions.length}
                    </span>
                    <h2 style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>{questions[currentQuestionIndex]}</h2>

                    {!isInterviewStarted ? (
                        <button className="btn" onClick={handleStart} style={{ fontSize: '1.2rem', padding: '1rem 2rem' }}>
                            Start Interview
                        </button>
                    ) : (
                        <div style={{ width: '100%', padding: '1rem', background: 'var(--background)', borderRadius: '0.5rem', border: '1px solid var(--border)', minHeight: '100px', textAlign: 'left', maxHeight: '200px', overflowY: 'auto' }}>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>YOUR ANSWER (TRANSCRIPT):</span>
                            {transcript || <span style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>Listening...</span>}
                        </div>
                    )}
                </div>

                {isInterviewStarted && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'auto' }}>
                        <button className="btn" onClick={handleNext}>
                            {currentQuestionIndex === questions.length - 1 ? 'Finish' : 'Next'} <ArrowRight size={16} style={{ marginLeft: '0.5rem' }} />
                        </button>
                    </div>
                )}
            </div>

            {/* Right: User Camera */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <MediaControls
                    stream={stream}
                    onToggleVideo={toggleVideo}
                    onToggleAudio={toggleAudio}
                />
                <div className="card">
                    <h3>Recording Status</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                        <div style={{
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            background: isListening ? '#22c55e' : '#ef4444',
                            boxShadow: isListening ? '0 0 10px #22c55e' : 'none',
                            transition: 'all 0.3s'
                        }} />
                        <span style={{ color: isListening ? '#22c55e' : 'var(--text-muted)' }}>
                            {isListening ? "Microphone Active (Listening)" : "Microphone Idle"}
                        </span>
                    </div>
                </div>

                {tabSwitches > 0 && (
                    <div className="card" style={{ border: '1px solid #ef4444', background: '#fef2f2' }}>
                        <h3 style={{ color: '#ef4444', margin: 0 }}>⚠️ Proctoring Alert</h3>
                        <p style={{ color: '#b91c1c', margin: '0.5rem 0 0 0', fontSize: '0.875rem' }}>
                            Tab switches detected: <strong>{tabSwitches}</strong>.
                            This will be reported to the recruiter.
                        </p>
                    </div>
                )}
            </div>
            <style>{`
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                .spin { animation: pulse 2s infinite; }
                @keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.5; } 100% { opacity: 1; } }
            `}</style>
        </div>
    );
};

export default InterviewPage;
