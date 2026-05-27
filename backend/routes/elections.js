const router   = require('express').Router();
const Election = require('../models/Election');
const protect  = require('../middleware/auth');

// Helper: sync status to DB based on current time
async function syncStatus(election) {
  const computed = election.computeStatus();
  if (election.status !== computed) {
    election.status = computed;
    await election.save();
  }
  return election;
}

// POST /api/elections — Officer schedules a new election
router.post('/', protect(['OFFICER', 'ADMIN']), async (req, res) => {
  try {
    const { title, description, constituency, startDate, endDate } = req.body;

    if (new Date(endDate) <= new Date(startDate)) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    const election = new Election({
      title, description, constituency,
      startDate: new Date(startDate),
      endDate:   new Date(endDate),
      createdBy: req.user.id,
    });

    await election.save();
    res.status(201).json(election);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/elections — List all elections (auto-syncs status)
router.get('/', async (req, res) => {
  try {
    const elections = await Election.find().sort({ startDate: -1 });
    const synced    = await Promise.all(elections.map(syncStatus));
    res.json(synced);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/elections/:id — Single election
router.get('/:id', async (req, res) => {
  try {
    const election = await Election.findById(req.params.id);
    if (!election) return res.status(404).json({ message: 'Election not found' });
    await syncStatus(election);
    res.json(election);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/elections/:id — Update election (officer)
router.put('/:id', protect(['OFFICER', 'ADMIN']), async (req, res) => {
  try {
    const election = await Election.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!election) return res.status(404).json({ message: 'Election not found' });
    res.json(election);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
