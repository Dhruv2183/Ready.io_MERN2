import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

function TransitionPage({ onLocationReady }) {
    const navigate = useNavigate();
    const [status, setStatus] = useState('Initializing...');
    const [progress, setProgress] = useState(0);
    const [userLocation, setUserLocation] = useState(null);

    useEffect(() => {
        const steps = async () => {
            // Step 1: Initialize
            setStatus('Connecting to dispatch center...');
            setProgress(20);
            await delay(800);

            // Step 2: Get location
            setStatus('Fetching your location...');
            setProgress(40);

            try {
                const position = await getCurrentPosition();
                setUserLocation({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                });
                setStatus('Location acquired successfully!');
                setProgress(60);

                // Store location for dashboard
                localStorage.setItem('userLocation', JSON.stringify({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                }));
            } catch (error) {
                console.log('Geolocation error:', error);
                setStatus('Using default location (India)');
                localStorage.setItem('userLocation', JSON.stringify({
                    lat: 20.5937,
                    lng: 78.9629
                }));
            }

            await delay(600);

            // Step 3: Load data
            setStatus('Loading incident data...');
            setProgress(80);
            await delay(600);

            // Step 4: Complete
            setStatus('Launching dashboard...');
            setProgress(100);
            await delay(400);

            navigate('/dashboard');
        };

        steps();
    }, [navigate]);

    const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    const getCurrentPosition = () => {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation not supported'));
                return;
            }
            navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: true,
                timeout: 5000,
                maximumAge: 0
            });
        });
    };

    return (
        <div className="transition-page">
            {/* Animated background */}
            <div className="transition-bg">
                <div className="radar-container">
                    <div className="radar-ring ring-1"></div>
                    <div className="radar-ring ring-2"></div>
                    <div className="radar-ring ring-3"></div>
                    <div className="radar-sweep"></div>
                    <div className="radar-center">
                        <span className="radar-icon">📍</span>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="transition-content">
                <div className="transition-logo">
                    <span className="logo-pulse">🚨</span>
                    <h1>Emergency Dispatch</h1>
                </div>

                <div className="transition-status">
                    <div className="status-text">{status}</div>
                    <div className="progress-bar">
                        <div
                            className="progress-fill"
                            style={{ width: `${progress}%` }}
                        ></div>
                    </div>
                    <div className="progress-percent">{progress}%</div>
                </div>

                {userLocation && (
                    <div className="location-info">
                        <span className="location-icon">✓</span>
                        Location: {userLocation.lat.toFixed(4)}°N, {userLocation.lng.toFixed(4)}°E
                    </div>
                )}
            </div>
        </div>
    );
}

export default TransitionPage;
