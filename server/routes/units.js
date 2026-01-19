import express from 'express';
import Unit from '../models/Unit.js';
import Incident from '../models/Incident.js';

const router = express.Router();

// Get all units
router.get('/', async (req, res) => {
    try {
        const { status, type } = req.query;
        const filter = {};

        if (status) filter.status = status;
        if (type) filter.type = type;

        const units = await Unit.find(filter)
            .populate('currentIncident', 'type description severity')
            .sort({ status: 1, name: 1 });

        res.json(units);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get single unit
router.get('/:id', async (req, res) => {
    try {
        const unit = await Unit.findById(req.params.id)
            .populate('currentIncident');

        if (!unit) {
            return res.status(404).json({ message: 'Unit not found' });
        }

        res.json(unit);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create new unit
router.post('/', async (req, res) => {
    try {
        const unit = new Unit(req.body);
        const savedUnit = await unit.save();
        res.status(201).json(savedUnit);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update unit status
router.put('/:id/status', async (req, res) => {
    try {
        const { status } = req.body;

        const unit = await Unit.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!unit) {
            return res.status(404).json({ message: 'Unit not found' });
        }

        res.json(unit);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update unit location
router.put('/:id/location', async (req, res) => {
    try {
        const { coordinates } = req.body;

        const unit = await Unit.findByIdAndUpdate(
            req.params.id,
            { 'location.coordinates': coordinates },
            { new: true }
        );

        if (!unit) {
            return res.status(404).json({ message: 'Unit not found' });
        }

        res.json(unit);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Find nearest available units to an incident
router.get('/nearby/:incidentId', async (req, res) => {
    try {
        const incident = await Incident.findById(req.params.incidentId);
        if (!incident) {
            return res.status(404).json({ message: 'Incident not found' });
        }

        const limit = parseInt(req.query.limit) || 5;

        const nearbyUnits = await Unit.find({
            status: 'available',
            'location': {
                $near: {
                    $geometry: {
                        type: 'Point',
                        coordinates: incident.location.coordinates
                    },
                    $maxDistance: 50000 // 50km radius
                }
            }
        }).limit(limit);

        res.json(nearbyUnits);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get unit statistics
router.get('/stats/summary', async (req, res) => {
    try {
        const totalUnits = await Unit.countDocuments();
        const availableUnits = await Unit.countDocuments({ status: 'available' });
        const dispatchedUnits = await Unit.countDocuments({ status: 'dispatched' });
        const busyUnits = await Unit.countDocuments({ status: 'busy' });
        const offlineUnits = await Unit.countDocuments({ status: 'offline' });

        const unitsByType = await Unit.aggregate([
            { $group: { _id: '$type', count: { $sum: 1 }, available: { $sum: { $cond: [{ $eq: ['$status', 'available'] }, 1, 0] } } } }
        ]);

        res.json({
            totalUnits,
            availableUnits,
            dispatchedUnits,
            busyUnits,
            offlineUnits,
            unitsByType: Object.fromEntries(unitsByType.map(u => [u._id, { total: u.count, available: u.available }]))
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
