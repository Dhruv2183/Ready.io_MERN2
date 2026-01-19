import mongoose from 'mongoose';

const incidentSchema = new mongoose.Schema({
    type: {
        type: String,
        required: true,
        enum: ['fire', 'medical', 'crime', 'accident', 'other']
    },
    description: {
        type: String,
        required: true
    },
    severity: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium'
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
        },
        address: String
    },
    status: {
        type: String,
        enum: ['pending', 'dispatched', 'in-progress', 'resolved'],
        default: 'pending'
    },
    assignedUnit: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Unit',
        default: null
    },
    dispatchedAt: Date,
    resolvedAt: Date,
    responseTime: Number, // in seconds
    reporterName: String,
    reporterPhone: String
}, {
    timestamps: true
});

// Create geospatial index
incidentSchema.index({ 'location': '2dsphere' });

const Incident = mongoose.model('Incident', incidentSchema);

export default Incident;
