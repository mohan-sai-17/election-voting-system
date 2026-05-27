const mongoose = require('mongoose');

/**
 * Voter model — registered by a Booth Officer.
 * Photo captured via webcam (react-webcam) and stored via Multer.
 */
const voterSchema = new mongoose.Schema({
  voterId:       { type: String, required: true, unique: true }, // e.g. VOTER-A1B2C3
  name:          { type: String, required: true, trim: true },
  age:           { type: Number, required: true, min: 18 },
  gender:        { type: String, enum: ['Male', 'Female', 'Other'], required: true },
  address:       { type: String, required: true },
  constituency:  { type: String, required: true },
  photoUrl:      { type: String },  // relative path to uploaded photo

  // Tracks which elections this voter has voted in
  hasVoted:  { type: Boolean, default: false },
  votedIn:   [{ type: mongoose.Schema.Types.ObjectId, ref: 'Election' }],

  registeredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt:    { type: Date, default: Date.now },
});

module.exports = mongoose.model('Voter', voterSchema);
