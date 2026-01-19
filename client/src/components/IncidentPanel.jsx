import { useState } from 'react';

function IncidentPanel({ incidents, onDispatch, onResolve, selectedIncident, onSelect }) {
    const [filter, setFilter] = useState('all');

    const filteredIncidents = incidents.filter(incident => {
        if (filter === 'all') return true;
        if (filter === 'pending') return incident.status === 'pending';
        if (filter === 'active') return ['dispatched', 'in-progress'].includes(incident.status);
        return incident.severity === filter;
    });

    const getSeverityClass = (severity) => `severity-${severity}`;
    const getStatusClass = (status) => `status-${status}`;

    const formatTime = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="panel incident-panel">
            <div className="panel-header">
                <h2>🚨 Active Incidents</h2>
                <span className="badge">{incidents.filter(i => i.status !== 'resolved').length}</span>
            </div>

            <div className="filter-tabs">
                {['all', 'pending', 'active', 'high', 'medium', 'low'].map(f => (
                    <button
                        key={f}
                        className={`filter-btn ${filter === f ? 'active' : ''}`}
                        onClick={() => setFilter(f)}
                    >
                        {f.charAt(0).toUpperCase() + f.slice(1)}
                    </button>
                ))}
            </div>

            <div className="incident-list">
                {filteredIncidents.length === 0 ? (
                    <div className="empty-state">
                        <span>📋</span>
                        <p>No incidents to display</p>
                    </div>
                ) : (
                    filteredIncidents.map(incident => (
                        <div
                            key={incident._id}
                            className={`incident-card ${selectedIncident?._id === incident._id ? 'selected' : ''}`}
                            onClick={() => onSelect(incident)}
                        >
                            <div className="incident-header">
                                <span className={`severity-dot ${getSeverityClass(incident.severity)}`}></span>
                                <span className="incident-type">{incident.type}</span>
                                <span className="incident-time">{formatTime(incident.createdAt)}</span>
                            </div>

                            <p className="incident-description">{incident.description}</p>

                            <div className="incident-footer">
                                <span className={`status-badge ${getStatusClass(incident.status)}`}>
                                    {incident.status}
                                </span>

                                {incident.status === 'pending' && (
                                    <button
                                        className="btn-dispatch"
                                        onClick={(e) => { e.stopPropagation(); onDispatch(incident); }}
                                    >
                                        Dispatch
                                    </button>
                                )}

                                {['dispatched', 'in-progress'].includes(incident.status) && (
                                    <button
                                        className="btn-resolve"
                                        onClick={(e) => { e.stopPropagation(); onResolve(incident._id); }}
                                    >
                                        Resolve
                                    </button>
                                )}

                                {incident.assignedUnit && (
                                    <span className="assigned-unit">
                                        🚗 {incident.assignedUnit.callSign}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default IncidentPanel;
