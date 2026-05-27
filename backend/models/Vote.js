const mongoose = require('mongoose');

/**
 * Vote model — one document per vote cast.
 * Compound unique index on (voter, election) enforces one-vote-per-election rule.
 */
const voteSchema = new mongoose.Schema({
  voter:      { type: mongoose.Schema.Types.ObjectId, ref: 'Voter',      required: true },
  contestant: { type: mongoose.Schema.Types.ObjectId, ref: 'Contestant', required: true },
  election:   { type: mongoose.Schema.Types.ObjectId, ref: 'Election',   required: true },
  timestamp:  { type: Date, default: Date.now },
});

// Prevents a voter from voting more than once in the same election
voteSchema.index({ voter: 1, election: 1 }, { unique: true });

module.exports = mongoose.model('Vote', voteSchema);
