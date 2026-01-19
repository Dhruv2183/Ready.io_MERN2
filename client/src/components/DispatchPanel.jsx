import { useState, useEffect } from 'react';
import { unitsAPI } from '../services/api';

function DispatchPanel({ incident, units, onDispatch, onClose }) {
    const [nearbyUnits, setNearbyUnits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedUnit, setSelectedUnit] = useState(null);

    const availableUnits = units.filter(u => u.status === 'available');

    useEffect(() => {
        if (incident) {
            loadNearbyUnits();
        }
    }, [incident]);

    const loadNearbyUnits = async () => {
        try {
            setLoading(true);
            const response = await unitsAPI.getNearby(incident._id, 5);
            setNearbyUnits(response.data);
        } catch (error) {
            console.error('Failed to load nearby units:', error);
            setNearbyUnits([]);
        } finally {
            setLoading(false);
        }
    };

    const handleDispatch = () => {
        if (selectedUnit) {
            onDispatch(incident._id, selectedUnit._id);
            onClose();
        }
    };

    const getUnitIcon = (type) => {
        const icons = { ambulance: '🚑', fire: '🚒', police: '🚓' };
        return icons[type] || '🚗';
    };

    if (!incident) return null;

    return (
        <div className="dispatch-modal-overlay" onClick={onClose}>
            <div className="dispatch-modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>📍 Dispatch Unit</h2>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>

                <div className="incident-summary">
                    <div className={`severity-indicator severity-${incident.severity}`}>
                        {incident.severity.toUpperCase()}
                    </div>
                    <div className="incident-info">
                        <h3>{incident.type.toUpperCase()}</h3>
                        <p>{incident.description}</p>
                        {incident.location.address && (
                            <span className="address">📍 {incident.location.address}</span>
                        )}
                    </div>
                </div>

                <div className="units-section">
                    <h4>🎯 Nearest Available Units</h4>
                    {loading ? (
                        <div className="loading">Loading nearby units...</div>
                    ) : nearbyUnits.length > 0 ? (
                        <div className="unit-list">
                            {nearbyUnits.map((unit, index) => (
                                <div
                                    key={unit._id}
                                    className={`unit-card ${selectedUnit?._id === unit._id ? 'selected' : ''}`}
                                    onClick={() => setSelectedUnit(unit)}
                                >
                                    <span className="unit-icon">{getUnitIcon(unit.type)}</span>
                                    <div className="unit-info">
                                        <strong>{unit.callSign}</strong>
                                        <span>{unit.name}</span>
                                    </div>
                                    {index === 0 && <span className="recommended-badge">Nearest</span>}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="no-units">No nearby units available</p>
                    )}
                </div>

                <div className="units-section">
                    <h4>📋 All Available Units ({availableUnits.length})</h4>
                    <div className="unit-list scrollable">
                        {availableUnits.map(unit => (
                            <div
                                key={unit._id}
                                className={`unit-card ${selectedUnit?._id === unit._id ? 'selected' : ''}`}
                                onClick={() => setSelectedUnit(unit)}
                            >
                                <span className="unit-icon">{getUnitIcon(unit.type)}</span>
                                <div className="unit-info">
                                    <strong>{unit.callSign}</strong>
                                    <span>{unit.name}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="modal-actions">
                    <button className="btn-cancel" onClick={onClose}>Cancel</button>
                    <button
                        className="btn-confirm"
                        disabled={!selectedUnit}
                        onClick={handleDispatch}
                    >
                        {selectedUnit ? `Dispatch ${selectedUnit.callSign}` : 'Select a Unit'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default DispatchPanel;
