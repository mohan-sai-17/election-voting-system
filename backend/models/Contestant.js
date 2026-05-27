const mongoose = require('mongoose');

/**
 * Contestant model — candidates added by Officers/Admins to an Election.
 */
const contestantSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  party:        { type: String, required: true, trim: true },
  symbol:       { type: String, trim: true },  // party/candidate symbol description
  photoUrl:     { type: String },              // uploaded photo via Multer
  constituency: { type: String, required: true },
  election:     { type: mongoose.Schema.Types.ObjectId, ref: 'Election', required: true },
  addedBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt:    { type: Date, default: Date.now },
});

module.exports = mongoose.model('Contestant', contestantSchema);
