import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet's default icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const severityColors = {
    low: '#22c55e',
    medium: '#f59e0b',
    high: '#ef4444'
};

const unitColors = {
    ambulance: '#3b82f6',
    fire: '#ef4444',
    police: '#8b5cf6'
};

const createIcon = (color, type) => {
    const isIncident = type === 'incident';
    const emoji = type === 'ambulance' ? '🚑' : type === 'fire' ? '🚒' : type === 'police' ? '🚓' : '!';

    return L.divIcon({
        html: isIncident
            ? `<div style="background:${color};width:24px;height:24px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;color:white;font-weight:bold;font-size:12px;">!</div>`
            : `<div style="background:${color};width:28px;height:28px;border-radius:6px;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:14px;">${emoji}</div>`,
        className: 'custom-marker',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -14]
    });
};

// Default center: India
const INDIA_CENTER = [20.5937, 78.9629];
const DEFAULT_ZOOM = 5;

function Map({ incidents = [], units = [], onIncidentClick, onUnitClick, userLocation }) {
    const mapRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const markersRef = useRef([]);
    const userMarkerRef = useRef(null);

    // Initialize map
    useEffect(() => {
        if (!mapRef.current || mapInstanceRef.current) return;

        // Use user location if available, otherwise default to India center
        const center = userLocation ? [userLocation.lat, userLocation.lng] : INDIA_CENTER;
        const zoom = userLocation ? 12 : DEFAULT_ZOOM;

        const map = L.map(mapRef.current).setView(center, zoom);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(map);

        mapInstanceRef.current = map;

        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };
    }, []);

    // Update map center when userLocation changes
    useEffect(() => {
        const map = mapInstanceRef.current;
        if (!map || !userLocation) return;

        map.setView([userLocation.lat, userLocation.lng], 12);

        // Add user location marker
        if (userMarkerRef.current) {
            userMarkerRef.current.remove();
        }

        userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], {
            icon: L.divIcon({
                html: `<div style="background:#3b82f6;width:16px;height:16px;border-radius:50%;border:3px solid white;box-shadow:0 0 0 4px rgba(59,130,246,0.3);"></div>`,
                className: 'user-location-marker',
                iconSize: [16, 16],
                iconAnchor: [8, 8]
            })
        }).addTo(map).bindPopup('Your Location');
    }, [userLocation]);

    // Update markers when data changes
    useEffect(() => {
        const map = mapInstanceRef.current;
        if (!map) return;

        // Clear existing markers
        markersRef.current.forEach(marker => marker.remove());
        markersRef.current = [];

        const allCoords = [];

        // Add incident markers
        incidents.forEach(incident => {
            if (!incident?.location?.coordinates?.length) return;

            const [lng, lat] = incident.location.coordinates;
            allCoords.push([lat, lng]);

            const marker = L.marker([lat, lng], {
                icon: createIcon(severityColors[incident.severity] || '#64748b', 'incident')
            })
                .addTo(map)
                .bindPopup(`
          <div style="font-family:sans-serif;">
            <strong style="color:${severityColors[incident.severity]}">${(incident.severity || '').toUpperCase()} - ${(incident.type || '').toUpperCase()}</strong>
            <p style="margin:8px 0;font-size:13px;">${incident.description || 'No description'}</p>
            <span style="background:rgba(0,0,0,0.1);padding:4px 8px;border-radius:4px;font-size:11px;">${incident.status || 'unknown'}</span>
          </div>
        `);

            marker.on('click', () => onIncidentClick?.(incident));
            markersRef.current.push(marker);
        });

        // Add unit markers
        units.forEach(unit => {
            if (!unit?.location?.coordinates?.length) return;

            const [lng, lat] = unit.location.coordinates;
            allCoords.push([lat, lng]);

            const marker = L.marker([lat, lng], {
                icon: createIcon(unitColors[unit.type] || '#64748b', unit.type)
            })
                .addTo(map)
                .bindPopup(`
          <div style="font-family:sans-serif;">
            <strong>${unit.callSign || 'Unknown'}</strong>
            <p style="margin:8px 0;font-size:13px;">${unit.name || 'Unknown unit'}</p>
            <span style="background:rgba(0,0,0,0.1);padding:4px 8px;border-radius:4px;font-size:11px;">${unit.status || 'unknown'}</span>
          </div>
        `);

            marker.on('click', () => onUnitClick?.(unit));
            markersRef.current.push(marker);
        });

        // Fit bounds if we have markers
        if (allCoords.length > 0) {
            try {
                map.fitBounds(allCoords, { padding: [50, 50], maxZoom: 14 });
            } catch (e) {
                console.error('Fit bounds error:', e);
            }
        }
    }, [incidents, units, onIncidentClick, onUnitClick]);

    return (
        <div
            ref={mapRef}
            style={{
                height: '100%',
                width: '100%',
                borderRadius: '12px',
                background: '#1e293b'
            }}
        />
    );
}

export default Map;
