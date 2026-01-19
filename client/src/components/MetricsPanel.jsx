import { useState, useEffect } from 'react';
import { incidentsAPI, unitsAPI } from '../services/api';

function MetricsPanel() {
    const [metrics, setMetrics] = useState(null);
    const [unitStats, setUnitStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadMetrics();
        const interval = setInterval(loadMetrics, 30000); // Refresh every 30s
        return () => clearInterval(interval);
    }, []);

    const loadMetrics = async () => {
        try {
            const [incidentRes, unitRes] = await Promise.all([
                incidentsAPI.getMetrics(),
                unitsAPI.getStats()
            ]);
            setMetrics(incidentRes.data);
            setUnitStats(unitRes.data);
        } catch (error) {
            console.error('Failed to load metrics:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatTime = (seconds) => {
        if (!seconds) return '—';
        const mins = Math.floor(seconds / 60);
        const secs = Math.round(seconds % 60);
        return `${mins}m ${secs}s`;
    };

    if (loading) {
        return (
            <div className="panel metrics-panel">
                <div className="panel-header">
                    <h2>📊 Performance</h2>
                </div>
                <div className="loading-state">Loading metrics...</div>
            </div>
        );
    }

    return (
        <div className="panel metrics-panel">
            <div className="panel-header">
                <h2>📊 Performance</h2>
            </div>

            <div className="metrics-grid">
                <div className="metric-card highlight">
                    <span className="metric-value">{formatTime(metrics?.avgResponseTime)}</span>
                    <span className="metric-label">Avg Response</span>
                </div>

                <div className="metric-card">
                    <span className="metric-value">{metrics?.totalIncidents || 0}</span>
                    <span className="metric-label">Total Incidents</span>
                </div>

                <div className="metric-card pending">
                    <span className="metric-value">{metrics?.pendingIncidents || 0}</span>
                    <span className="metric-label">Pending</span>
                </div>

                <div className="metric-card active">
                    <span className="metric-value">{metrics?.activeIncidents || 0}</span>
                    <span className="metric-label">Active</span>
                </div>

                <div className="metric-card resolved">
                    <span className="metric-value">{metrics?.resolvedIncidents || 0}</span>
                    <span className="metric-label">Resolved</span>
                </div>
            </div>

            <div className="severity-breakdown">
                <h4>Severity Breakdown</h4>
                <div className="severity-bars">
                    <div className="severity-bar">
                        <span className="label">High</span>
                        <div className="bar-container">
                            <div
                                className="bar high"
                                style={{ width: `${((metrics?.severityCounts?.high || 0) / (metrics?.totalIncidents || 1)) * 100}%` }}
                            ></div>
                        </div>
                        <span className="count">{metrics?.severityCounts?.high || 0}</span>
                    </div>
                    <div className="severity-bar">
                        <span className="label">Medium</span>
                        <div className="bar-container">
                            <div
                                className="bar medium"
                                style={{ width: `${((metrics?.severityCounts?.medium || 0) / (metrics?.totalIncidents || 1)) * 100}%` }}
                            ></div>
                        </div>
                        <span className="count">{metrics?.severityCounts?.medium || 0}</span>
                    </div>
                    <div className="severity-bar">
                        <span className="label">Low</span>
                        <div className="bar-container">
                            <div
                                className="bar low"
                                style={{ width: `${((metrics?.severityCounts?.low || 0) / (metrics?.totalIncidents || 1)) * 100}%` }}
                            ></div>
                        </div>
                        <span className="count">{metrics?.severityCounts?.low || 0}</span>
                    </div>
                </div>
            </div>

            <div className="unit-status">
                <h4>Unit Status</h4>
                <div className="status-grid">
                    <div className="status-item available">
                        <span className="count">{unitStats?.availableUnits || 0}</span>
                        <span className="label">Available</span>
                    </div>
                    <div className="status-item dispatched">
                        <span className="count">{unitStats?.dispatchedUnits || 0}</span>
                        <span className="label">Dispatched</span>
                    </div>
                    <div className="status-item offline">
                        <span className="count">{unitStats?.offlineUnits || 0}</span>
                        <span className="label">Offline</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default MetricsPanel;
