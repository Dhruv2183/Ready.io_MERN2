import mongoose from 'mongoose';

const unitSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    callSign: {
        type: String,
        required: true,
        unique: true
    },
    type: {
        type: String,
        required: true,
        enum: ['ambulance', 'fire', 'police']
    },
    status: {
        type: String,
        enum: ['available', 'dispatched', 'busy', 'offline'],
        default: 'available'
    },
    location: {
        type: {
            type: String,
            enum: ['Point'],
            default: 'Point'
        },
        coordinates: {
            type: [Number], // [longitude, latitude]
            required: true
        }
    },
    currentIncident: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Incident',
        default: null
    },
    totalResponses: {
        type: Number,
        default: 0
    },
    avgResponseTime: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Create geospatial index
unitSchema.index({ 'location': '2dsphere' });

const Unit = mongoose.model('Unit', unitSchema);

export default Unit;
