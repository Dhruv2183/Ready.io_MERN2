import express from 'express';
import Incident from '../models/Incident.js';
import Unit from '../models/Unit.js';
import { classifyIncidentSeverity } from '../services/aiClassifier.js';

const router = express.Router();

// Get all incidents
router.get('/', async (req, res) => {
    try {
        const { status, severity } = req.query;
        const filter = {};

        if (status) filter.status = status;
        if (severity) filter.severity = severity;

        const incidents = await Incident.find(filter)
            .populate('assignedUnit', 'name callSign type')
            .sort({ createdAt: -1 });

        res.json(incidents);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get single incident
router.get('/:id', async (req, res) => {
    try {
        const incident = await Incident.findById(req.params.id)
            .populate('assignedUnit');

        if (!incident) {
            return res.status(404).json({ message: 'Incident not found' });
        }

        res.json(incident);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create new incident
router.post('/', async (req, res) => {
    try {
        const { type, description, location, reporterName, reporterPhone } = req.body;

        // AI-powered severity classification
        const severity = await classifyIncidentSeverity(description, type);

        const incident = new Incident({
            type,
            description,
            severity,
            location,
            reporterName,
            reporterPhone
        });

        const savedIncident = await incident.save();
        res.status(201).json(savedIncident);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Dispatch unit to incident
router.put('/:id/dispatch', async (req, res) => {
    try {
        const { unitId } = req.body;

        const incident = await Incident.findById(req.params.id);
        if (!incident) {
            return res.status(404).json({ message: 'Incident not found' });
        }

        const unit = await Unit.findById(unitId);
        if (!unit) {
            return res.status(404).json({ message: 'Unit not found' });
        }

        if (unit.status !== 'available') {
            return res.status(400).json({ message: 'Unit is not available' });
        }

        // Update incident
        incident.status = 'dispatched';
        incident.assignedUnit = unitId;
        incident.dispatchedAt = new Date();
        await incident.save();

        // Update unit
        unit.status = 'dispatched';
        unit.currentIncident = incident._id;
        await unit.save();

        const populatedIncident = await Incident.findById(incident._id)
            .populate('assignedUnit', 'name callSign type');

        res.json(populatedIncident);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Resolve incident
router.put('/:id/resolve', async (req, res) => {
    try {
        const incident = await Incident.findById(req.params.id);
        if (!incident) {
            return res.status(404).json({ message: 'Incident not found' });
        }

        const resolvedAt = new Date();
        incident.status = 'resolved';
        incident.resolvedAt = resolvedAt;

        // Calculate response time if dispatched
        if (incident.dispatchedAt) {
            incident.responseTime = Math.round((resolvedAt - incident.dispatchedAt) / 1000);
        }

        await incident.save();

        // Free up the unit
        if (incident.assignedUnit) {
            const unit = await Unit.findById(incident.assignedUnit);
            if (unit) {
                unit.status = 'available';
                unit.currentIncident = null;
                unit.totalResponses += 1;

                // Update average response time
                if (incident.responseTime) {
                    unit.avgResponseTime = Math.round(
                        (unit.avgResponseTime * (unit.totalResponses - 1) + incident.responseTime) / unit.totalResponses
                    );
                }

                await unit.save();
            }
        }

        res.json(incident);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get metrics
router.get('/stats/metrics', async (req, res) => {
    try {
        const totalIncidents = await Incident.countDocuments();
        const pendingIncidents = await Incident.countDocuments({ status: 'pending' });
        const activeIncidents = await Incident.countDocuments({ status: { $in: ['dispatched', 'in-progress'] } });
        const resolvedIncidents = await Incident.countDocuments({ status: 'resolved' });

        const severityCounts = await Incident.aggregate([
            { $group: { _id: '$severity', count: { $sum: 1 } } }
        ]);

        const avgResponseTime = await Incident.aggregate([
            { $match: { responseTime: { $exists: true, $ne: null } } },
            { $group: { _id: null, avg: { $avg: '$responseTime' } } }
        ]);

        res.json({
            totalIncidents,
            pendingIncidents,
            activeIncidents,
            resolvedIncidents,
            severityCounts: Object.fromEntries(severityCounts.map(s => [s._id, s.count])),
            avgResponseTime: avgResponseTime[0]?.avg || 0
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
