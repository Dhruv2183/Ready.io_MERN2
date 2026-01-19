import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Incident from './models/Incident.js';
import Unit from './models/Unit.js';

dotenv.config();

// Connect to MongoDB
await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/emergency-dispatch');
console.log('Connected to MongoDB');

// Clear existing data
await Incident.deleteMany({});
await Unit.deleteMany({});
console.log('Cleared existing data');

// Indian cities with coordinates
const indianCities = [
    { name: 'Delhi', lat: 28.6139, lng: 77.2090 },
    { name: 'Mumbai', lat: 19.0760, lng: 72.8777 },
    { name: 'Bangalore', lat: 12.9716, lng: 77.5946 },
    { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
    { name: 'Kolkata', lat: 22.5726, lng: 88.3639 },
    { name: 'Hyderabad', lat: 17.3850, lng: 78.4867 },
    { name: 'Pune', lat: 18.5204, lng: 73.8567 },
    { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
    { name: 'Jaipur', lat: 26.9124, lng: 75.7873 },
    { name: 'Lucknow', lat: 26.8467, lng: 80.9462 },
];

function randomOffset() {
    return (Math.random() - 0.5) * 0.05; // Smaller offset for more realistic spread
}

function getRandomCity() {
    return indianCities[Math.floor(Math.random() * indianCities.length)];
}

// Create sample units
const unitTypes = ['ambulance', 'fire', 'police'];
const unitNames = {
    ambulance: ['Medic', 'Rescue', 'EMS'],
    fire: ['Engine', 'Ladder', 'Squad'],
    police: ['Patrol', 'Unit', 'Response']
};

const units = [];
for (let i = 0; i < 15; i++) {
    const city = getRandomCity();
    const type = unitTypes[i % 3];
    const prefix = unitNames[type][Math.floor(Math.random() * 3)];
    units.push({
        name: `${prefix} ${type.charAt(0).toUpperCase() + type.slice(1)} ${i + 1} - ${city.name}`,
        callSign: `${type.substring(0, 3).toUpperCase()}-${100 + i}`,
        type,
        status: Math.random() > 0.15 ? 'available' : 'offline',
        location: {
            type: 'Point',
            coordinates: [city.lng + randomOffset(), city.lat + randomOffset()]
        },
        totalResponses: Math.floor(Math.random() * 50),
        avgResponseTime: Math.floor(Math.random() * 600) + 120
    });
}

await Unit.insertMany(units);
console.log(`Created ${units.length} units across Indian cities`);

// Sample incidents with Indian context
const incidentTypes = ['fire', 'medical', 'crime', 'accident', 'other'];
const incidentDescriptions = {
    fire: [
        'Structure fire reported at residential building',
        'Small kitchen fire in apartment complex',
        'Vehicle fire on highway',
        'Factory fire with possible chemical hazard',
        'Electrical fire in commercial building'
    ],
    medical: [
        'Chest pain, difficulty breathing, elderly patient',
        'Road accident victim, multiple injuries',
        'Unconscious person at railway station',
        'Allergic reaction, throat swelling',
        'Heat stroke victim at construction site'
    ],
    crime: [
        'Robbery in progress at jewelry store',
        'Suspicious activity near bank',
        'Domestic disturbance call',
        'Chain snatching incident reported',
        'ATM theft attempt'
    ],
    accident: [
        'Multi-vehicle collision on expressway',
        'Two-wheeler accident, rider injured',
        'Bus accident, multiple casualties',
        'Auto-rickshaw overturned',
        'Truck accident blocking traffic'
    ],
    other: [
        'Building collapse, rescue needed',
        'Flood water logging in area',
        'Gas leak in residential area',
        'Power lines down after storm',
        'Animal rescue operation needed'
    ]
};

const streetNames = [
    'MG Road', 'Station Road', 'Gandhi Nagar', 'Sector 18', 'Ring Road',
    'Civil Lines', 'Nehru Place', 'JP Nagar', 'Bandra West', 'Koramangala'
];

const incidents = [];
for (let i = 0; i < 18; i++) {
    const city = getRandomCity();
    const type = incidentTypes[Math.floor(Math.random() * incidentTypes.length)];
    const descriptions = incidentDescriptions[type];
    const description = descriptions[Math.floor(Math.random() * descriptions.length)];
    const street = streetNames[Math.floor(Math.random() * streetNames.length)];

    let severity;
    if (description.toLowerCase().includes('chemical') ||
        description.toLowerCase().includes('unconscious') ||
        description.toLowerCase().includes('multiple casualties') ||
        description.toLowerCase().includes('collapse')) {
        severity = 'high';
    } else if (description.toLowerCase().includes('small') ||
        description.toLowerCase().includes('animal') ||
        description.toLowerCase().includes('domestic')) {
        severity = 'low';
    } else {
        severity = 'medium';
    }

    const status = i < 6 ? 'pending' : ['dispatched', 'in-progress', 'resolved'][Math.floor(Math.random() * 3)];

    incidents.push({
        type,
        description,
        severity,
        status,
        location: {
            type: 'Point',
            coordinates: [city.lng + randomOffset(), city.lat + randomOffset()],
            address: `${Math.floor(Math.random() * 999) + 1} ${street}, ${city.name}`
        },
        reporterName: `Reporter ${i + 1}`,
        reporterPhone: `+91-${String(Math.floor(Math.random() * 9000000000) + 1000000000)}`,
        createdAt: new Date(Date.now() - Math.random() * 3600000 * 4)
    });
}

await Incident.insertMany(incidents);
console.log(`Created ${incidents.length} incidents across Indian cities`);

// Summary
console.log('\n📊 Data Summary:');
console.log(`   Units: ${await Unit.countDocuments()} (${await Unit.countDocuments({ status: 'available' })} available)`);
console.log(`   Incidents: ${await Incident.countDocuments()} (${await Incident.countDocuments({ status: 'pending' })} pending)`);
console.log(`   Cities covered: ${indianCities.map(c => c.name).join(', ')}`);

await mongoose.disconnect();
console.log('\n✅ India sample data generated successfully!');
