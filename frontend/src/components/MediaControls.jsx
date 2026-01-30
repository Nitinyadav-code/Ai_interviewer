import React, { useRef, useEffect, useState } from 'react';
import { Camera, Mic, MicOff, Video, VideoOff } from 'lucide-react';

const MediaControls = ({ stream, onToggleVideo, onToggleAudio }) => {
    const videoRef = useRef(null);
    const [isVideoEnabled, setIsVideoEnabled] = useState(true);
    const [isAudioEnabled, setIsAudioEnabled] = useState(true);

    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream]);

    const handleVideoToggle = () => {
        setIsVideoEnabled(!isVideoEnabled);
        onToggleVideo(!isVideoEnabled);
    };

    const handleAudioToggle = () => {
        setIsAudioEnabled(!isAudioEnabled);
        onToggleAudio(!isAudioEnabled);
    };

    return (
        <div style={{ position: 'relative', width: '100%', height: '400px', backgroundColor: '#000', borderRadius: '1rem', overflow: 'hidden' }}>
            <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
            />

            <div style={{
                position: 'absolute',
                bottom: '1rem',
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                gap: '1rem',
                padding: '0.5rem 1rem',
                backgroundColor: 'rgba(0,0,0,0.5)',
                borderRadius: '2rem'
            }}>
                <button
                    onClick={handleAudioToggle}
                    style={{
                        background: isAudioEnabled ? 'var(--primary)' : '#ef4444',
                        border: 'none',
                        borderRadius: '50%',
                        width: '40px',
                        height: '40px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        cursor: 'pointer'
                    }}
                >
                    {isAudioEnabled ? <Mic size={20} /> : <MicOff size={20} />}
                </button>
                <button
                    onClick={handleVideoToggle}
                    style={{
                        background: isVideoEnabled ? 'var(--primary)' : '#ef4444',
                        border: 'none',
                        borderRadius: '50%',
                        width: '40px',
                        height: '40px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        cursor: 'pointer'
                    }}
                >
                    {isVideoEnabled ? <Video size={20} /> : <VideoOff size={20} />}
                </button>
            </div>
        </div>
    );
};

export default MediaControls;
