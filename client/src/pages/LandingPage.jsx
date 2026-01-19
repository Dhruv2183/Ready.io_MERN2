import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

function LandingPage() {
    const navigate = useNavigate();
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        setIsVisible(true);
    }, []);

    const handleGetStarted = () => {
        navigate('/loading');
    };

    return (
        <div className="landing-page">
            {/* Animated background */}
            <div className="landing-bg">
                <div className="gradient-orb orb-1"></div>
                <div className="gradient-orb orb-2"></div>
                <div className="gradient-orb orb-3"></div>
                <div className="grid-overlay"></div>
            </div>

            {/* Main content */}
            <div className={`landing-content ${isVisible ? 'visible' : ''}`}>
                <div className="landing-badge">
                    <span className="pulse-dot"></span>
                    AI-Powered Emergency Response
                </div>

                <h1 className="landing-title">
                    <span className="title-line">Emergency</span>
                    <span className="title-line gradient-text">Dispatch</span>
                    <span className="title-line">System</span>
                </h1>

                <p className="landing-subtitle">
                    Real-time incident management powered by artificial intelligence.
                    Coordinate emergency responses faster, smarter, and more efficiently.
                </p>

                <div className="landing-features">
                    <div className="feature-card">
                        <span className="feature-icon">🚨</span>
                        <div>
                            <h3>Real-time Tracking</h3>
                            <p>Live incident monitoring across all zones</p>
                        </div>
                    </div>
                    <div className="feature-card">
                        <span className="feature-icon">🤖</span>
                        <div>
                            <h3>AI Classification</h3>
                            <p>Smart severity assessment for faster response</p>
                        </div>
                    </div>
                    <div className="feature-card">
                        <span className="feature-icon">📍</span>
                        <div>
                            <h3>Geo-location</h3>
                            <p>Automated nearest unit dispatch</p>
                        </div>
                    </div>
                </div>

                <button className="cta-button" onClick={handleGetStarted}>
                    <span>Get Started</span>
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <path d="M4 10H16M16 10L11 5M16 10L11 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </button>

                <div className="landing-stats">
                    <div className="landing-stat">
                        <span className="stat-number">1.5s</span>
                        <span className="stat-text">Avg Response</span>
                    </div>
                    <div className="stat-divider"></div>
                    <div className="landing-stat">
                        <span className="stat-number">99.9%</span>
                        <span className="stat-text">Uptime</span>
                    </div>
                    <div className="stat-divider"></div>
                    <div className="landing-stat">
                        <span className="stat-number">24/7</span>
                        <span className="stat-text">Monitoring</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default LandingPage;
