import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config({ path: './server/.env' });

// Connect to MongoDB
await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/emergency-dispatch');
console.log('Connected to MongoDB');

// Import models
const Incident = (await import('./server/models/Incident.js')).default;
const Unit = (await import('./server/models/Unit.js')).default;

// Clear existing data
await Incident.deleteMany({});
await Unit.deleteMany({});
console.log('Cleared existing data');

// Sample location around a city (e.g., New York City area)
const centerLat = 40.7128;
const centerLng = -74.0060;

function randomOffset() {
    return (Math.random() - 0.5) * 0.1; // ~5km radius
}

// Create sample units
const unitTypes = ['ambulance', 'fire', 'police'];
const unitNames = {
    ambulance: ['Medic', 'Rescue', 'EMS'],
    fire: ['Engine', 'Ladder', 'Squad'],
    police: ['Patrol', 'Unit', 'Response']
};

const units = [];
for (let i = 0; i < 12; i++) {
    const type = unitTypes[i % 3];
    const prefix = unitNames[type][Math.floor(Math.random() * 3)];
    units.push({
        name: `${prefix} ${type.charAt(0).toUpperCase() + type.slice(1)} ${i + 1}`,
        callSign: `${type.substring(0, 3).toUpperCase()}-${100 + i}`,
        type,
        status: Math.random() > 0.2 ? 'available' : 'offline',
        location: {
            type: 'Point',
            coordinates: [centerLng + randomOffset(), centerLat + randomOffset()]
        },
        totalResponses: Math.floor(Math.random() * 50),
        avgResponseTime: Math.floor(Math.random() * 600) + 120
    });
}

await Unit.insertMany(units);
console.log(`Created ${units.length} units`);

// Create sample incidents
const incidentTypes = ['fire', 'medical', 'crime', 'accident', 'other'];
const incidentDescriptions = {
    fire: [
        'Structure fire reported at residential building',
        'Small kitchen fire, occupants evacuating',
        'Vehicle fire on highway, traffic blocked',
        'Brush fire spreading near neighborhood',
        'Smoke visible from commercial building'
    ],
    medical: [
        'Chest pain, difficulty breathing, elderly patient',
        'Fall victim, possible fracture, conscious',
        'Unconscious person found in park',
        'Allergic reaction, throat swelling',
        'Minor laceration, bleeding controlled'
    ],
    crime: [
        'Burglary in progress, suspect fleeing',
        'Suspicious person near school',
        'Noise complaint, loud party',
        'Shoplifting reported at retail store',
        'Armed robbery at convenience store'
    ],
    accident: [
        'Multi-vehicle collision, injuries reported',
        'Single car accident, vehicle off road',
        'Pedestrian struck by vehicle',
        'Minor fender bender, no injuries',
        'Motorcycle accident, rider injured'
    ],
    other: [
        'Welfare check requested for elderly neighbor',
        'Cat stuck in tree, owner requesting assistance',
        'Water main break flooding street',
        'Power lines down after storm',
        'Assistance needed for locked vehicle'
    ]
};

const severities = ['low', 'medium', 'high'];
const statuses = ['pending', 'dispatched', 'in-progress', 'resolved'];

const incidents = [];
for (let i = 0; i < 15; i++) {
    const type = incidentTypes[Math.floor(Math.random() * incidentTypes.length)];
    const descriptions = incidentDescriptions[type];
    const description = descriptions[Math.floor(Math.random() * descriptions.length)];

    // Determine severity based on keywords
    let severity;
    if (description.toLowerCase().includes('armed') ||
        description.toLowerCase().includes('unconscious') ||
        description.toLowerCase().includes('structure fire')) {
        severity = 'high';
    } else if (description.toLowerCase().includes('minor') ||
        description.toLowerCase().includes('cat') ||
        description.toLowerCase().includes('noise')) {
        severity = 'low';
    } else {
        severity = 'medium';
    }

    const status = statuses[Math.floor(Math.random() * statuses.length)];

    incidents.push({
        type,
        description,
        severity,
        status,
        location: {
            type: 'Point',
            coordinates: [centerLng + randomOffset(), centerLat + randomOffset()],
            address: `${Math.floor(Math.random() * 999) + 1} Sample Street`
        },
        reporterName: `Reporter ${i + 1}`,
        reporterPhone: `555-${String(Math.floor(Math.random() * 9000) + 1000)}`,
        createdAt: new Date(Date.now() - Math.random() * 3600000 * 4) // Random time in last 4 hours
    });
}

await Incident.insertMany(incidents);
console.log(`Created ${incidents.length} incidents`);

// Show summary
const summary = {
    units: await Unit.countDocuments(),
    availableUnits: await Unit.countDocuments({ status: 'available' }),
    incidents: await Incident.countDocuments(),
    pendingIncidents: await Incident.countDocuments({ status: 'pending' })
};

console.log('\n📊 Data Summary:');
console.log(`   Units: ${summary.units} (${summary.availableUnits} available)`);
console.log(`   Incidents: ${summary.incidents} (${summary.pendingIncidents} pending)`);

await mongoose.disconnect();
console.log('\n✅ Sample data generated successfully!');
