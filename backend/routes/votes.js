const router     = require('express').Router();
const mongoose   = require('mongoose');
const Vote       = require('../models/Vote');
const Voter      = require('../models/Voter');
const Contestant = require('../models/Contestant');
const Election   = require('../models/Election');

/**
 * POST /api/votes — Voter casts a vote
 *
 * Request body: { voterId (ObjectId), contestantId, electionId }
 *
 * Rules enforced:
 *  1. Voter must exist
 *  2. Election must be ONGOING
 *  3. Voter must not have already voted in this election
 *  4. Contestant must belong to this election
 */
router.post('/', async (req, res) => {
  try {
    const { voterId, contestantId, electionId } = req.body;

    const [voter, election, contestant] = await Promise.all([
      Voter.findById(voterId),
      Election.findById(electionId),
      Contestant.findById(contestantId),
    ]);

    if (!voter)      return res.status(404).json({ message: 'Voter not found' });
    if (!election)   return res.status(404).json({ message: 'Election not found' });
    if (!contestant) return res.status(404).json({ message: 'Contestant not found' });

    // Ensure election is currently active
    const status = election.computeStatus();
    if (status !== 'ONGOING') {
      return res.status(400).json({ message: `Voting is not open. Election is ${status}.` });
    }

    // Check if already voted in this election
    if (voter.votedIn.some(id => id.toString() === electionId)) {
      return res.status(400).json({ message: 'You have already voted in this election' });
    }

    // Record the vote
    const vote = new Vote({ voter: voterId, contestant: contestantId, election: electionId });
    await vote.save();

    // Mark voter record
    voter.hasVoted = true;
    voter.votedIn.push(electionId);
    await voter.save();

    res.status(201).json({ message: 'Vote cast successfully! Thank you for participating.' });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'You have already voted in this election' });
    }
    res.status(500).json({ message: err.message });
  }
});

/**
 * GET /api/votes/results/:electionId — Get election results
 *
 * Uses MongoDB aggregation to count votes per contestant,
 * then populates contestant details for display.
 */
router.get('/results/:electionId', async (req, res) => {
  try {
    const electionId = mongoose.Types.ObjectId.createFromHexString(req.params.electionId);

    // Aggregate vote counts per contestant
    const voteCounts = await Vote.aggregate([
      { $match: { election: electionId } },
      { $group: { _id: '$contestant', count: { $sum: 1 } } },
      { $sort:  { count: -1 } },
    ]);

    // Fetch all contestants in this election (include those with 0 votes)
    const allContestants = await Contestant.find({ election: req.params.electionId });

    // Merge vote counts with contestant details
    const results = allContestants.map(c => {
      const found = voteCounts.find(v => v._id.toString() === c._id.toString());
      return { contestant: c, voteCount: found ? found.count : 0 };
    }).sort((a, b) => b.voteCount - a.voteCount);

    const totalVotes = results.reduce((sum, r) => sum + r.voteCount, 0);

    res.json({ results, totalVotes });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/votes/count/:electionId — Quick total vote count
router.get('/count/:electionId', async (req, res) => {
  try {
    const count = await Vote.countDocuments({ election: req.params.electionId });
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
