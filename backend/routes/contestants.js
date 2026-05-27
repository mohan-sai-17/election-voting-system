const router     = require('express').Router();
const Contestant = require('../models/Contestant');
const protect    = require('../middleware/auth');
const upload     = require('../middleware/upload');

// POST /api/contestants — Officer adds a contestant to an election
router.post('/', protect(['OFFICER', 'ADMIN']), upload.single('photo'), async (req, res) => {
  try {
    const { name, party, symbol, constituency, election } = req.body;

    const contestant = new Contestant({
      name, party, symbol, constituency,
      election,
      photoUrl: req.file ? `/uploads/${req.file.filename}` : null,
      addedBy:  req.user.id,
    });

    await contestant.save();
    res.status(201).json(contestant);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/contestants — List contestants (filter by election)
router.get('/', async (req, res) => {
  try {
    const filter = req.query.election ? { election: req.query.election } : {};
    const contestants = await Contestant.find(filter)
      .populate('election', 'title constituency status')
      .sort({ createdAt: 1 });
    res.json(contestants);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/contestants/:id
router.get('/:id', async (req, res) => {
  try {
    const c = await Contestant.findById(req.params.id).populate('election');
    if (!c) return res.status(404).json({ message: 'Contestant not found' });
    res.json(c);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
