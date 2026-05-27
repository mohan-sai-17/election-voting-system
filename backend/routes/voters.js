const router  = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const Voter   = require('../models/Voter');
const protect = require('../middleware/auth');
const upload  = require('../middleware/upload');

/**
 * POST /api/voters
 * Booth officer registers a voter — captures photo (webcam/upload) + basic details.
 * Photo is stored locally via Multer; path saved in DB.
 */
router.post('/', protect(['OFFICER', 'ADMIN']), upload.single('photo'), async (req, res) => {
  try {
    const { name, age, gender, address, constituency } = req.body;

    const voter = new Voter({
      voterId:      `VOTER-${uuidv4().split('-')[0].toUpperCase()}`,
      name,
      age:          Number(age),
      gender,
      address,
      constituency,
      photoUrl:     req.file ? `/uploads/${req.file.filename}` : null,
      registeredBy: req.user.id,
    });

    await voter.save();
    res.status(201).json(voter);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/voters — List all voters (officer view)
router.get('/', protect(['OFFICER', 'ADMIN']), async (req, res) => {
  try {
    const { constituency } = req.query;
    const filter = constituency ? { constituency } : {};
    const voters = await Voter.find(filter).sort({ createdAt: -1 });
    res.json(voters);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * GET /api/voters/verify/:voterId
 * Voter enters their voter ID to authenticate before casting vote.
 * Returns limited info (no sensitive details).
 */
router.get('/verify/:voterId', async (req, res) => {
  try {
    const voter = await Voter.findOne({ voterId: req.params.voterId.toUpperCase() });
    if (!voter) return res.status(404).json({ message: 'Voter ID not found. Please contact your booth officer.' });

    res.json({
      id:           voter._id,
      name:         voter.name,
      constituency: voter.constituency,
      photoUrl:     voter.photoUrl,
      hasVoted:     voter.hasVoted,
      votedIn:      voter.votedIn,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/voters/:id — Get single voter
router.get('/:id', protect(['OFFICER', 'ADMIN']), async (req, res) => {
  try {
    const voter = await Voter.findById(req.params.id);
    if (!voter) return res.status(404).json({ message: 'Voter not found' });
    res.json(voter);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
