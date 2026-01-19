import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Map from './components/Map';
import IncidentPanel from './components/IncidentPanel';
import DispatchPanel from './components/DispatchPanel';
import MetricsPanel from './components/MetricsPanel';
import LandingPage from './pages/LandingPage';
import TransitionPage from './pages/TransitionPage';
import { incidentsAPI, unitsAPI } from './services/api';
import './App.css';

function Dashboard() {
  const [incidents, setIncidents] = useState([]);
  const [units, setUnits] = useState([]);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [dispatchingIncident, setDispatchingIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    // Get stored user location
    const stored = localStorage.getItem('userLocation');
    if (stored) {
      setUserLocation(JSON.parse(stored));
    }
  }, []);

  const loadData = useCallback(async () => {
    try {
      const [incidentsRes, unitsRes] = await Promise.all([
        incidentsAPI.getAll(),
        unitsAPI.getAll()
      ]);
      setIncidents(incidentsRes.data || []);
      setUnits(unitsRes.data || []);
      setError(null);
    } catch (err) {
      console.error('Failed to load data:', err);
      setError('Failed to connect to server. Make sure the backend is running on port 5001.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 10000);
    return () => clearInterval(interval);
  }, [loadData]);

  const handleDispatch = async (incidentId, unitId) => {
    try {
      await incidentsAPI.dispatch(incidentId, unitId);
      await loadData();
      setDispatchingIncident(null);
    } catch (err) {
      console.error('Failed to dispatch:', err);
      alert('Failed to dispatch unit. Please try again.');
    }
  };

  const handleResolve = async (incidentId) => {
    try {
      await incidentsAPI.resolve(incidentId);
      await loadData();
    } catch (err) {
      console.error('Failed to resolve:', err);
      alert('Failed to resolve incident. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <h2>Loading Emergency Dispatch...</h2>
      </div>
    );
  }

  const pendingCount = incidents.filter(i => i.status === 'pending').length;
  const availableCount = units.filter(u => u.status === 'available').length;

  return (
    <div className="app">
      <header className="app-header">
        <div className="logo">
          <span className="logo-icon">🚨</span>
          <h1>Emergency Dispatch</h1>
        </div>
        <div className="header-stats">
          <div className="stat">
            <span className="stat-value">{pendingCount}</span>
            <span className="stat-label">Pending</span>
          </div>
          <div className="stat">
            <span className="stat-value">{availableCount}</span>
            <span className="stat-label">Available Units</span>
          </div>
        </div>
        <div className="header-actions">
          <button className="refresh-btn" onClick={loadData}>
            🔄 Refresh
          </button>
        </div>
      </header>

      {error && (
        <div className="error-banner">
          ⚠️ {error}
          <button onClick={loadData}>Retry</button>
        </div>
      )}

      <main className="app-main">
        <div className="map-section">
          <Map
            incidents={incidents}
            units={units}
            selectedIncident={selectedIncident}
            onIncidentClick={setSelectedIncident}
            onUnitClick={(unit) => console.log('Unit clicked:', unit)}
            userLocation={userLocation}
          />
        </div>

        <aside className="sidebar">
          <IncidentPanel
            incidents={incidents}
            selectedIncident={selectedIncident}
            onSelect={setSelectedIncident}
            onDispatch={setDispatchingIncident}
            onResolve={handleResolve}
          />
          <MetricsPanel />
        </aside>
      </main>

      {dispatchingIncident && (
        <DispatchPanel
          incident={dispatchingIncident}
          units={units}
          onDispatch={handleDispatch}
          onClose={() => setDispatchingIncident(null)}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/loading" element={<TransitionPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
