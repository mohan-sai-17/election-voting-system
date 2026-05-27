const mongoose = require('mongoose');

/**
 * Election model — created and managed by Officers/Admins.
 * Status auto-transitions: SCHEDULED → ONGOING → COMPLETED
 */
const electionSchema = new mongoose.Schema({
  title:        { type: String, required: true, trim: true },
  description:  { type: String, trim: true },
  constituency: { type: String, required: true },
  startDate:    { type: Date, required: true },
  endDate:      { type: Date, required: true },
  status: {
    type: String,
    enum: ['SCHEDULED', 'ONGOING', 'COMPLETED'],
    default: 'SCHEDULED',
  },
  createdBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt:  { type: Date, default: Date.now },
});

/**
 * Computes and returns the current status based on system time.
 * Called before returning election data to the client.
 */
electionSchema.methods.computeStatus = function () {
  const now = new Date();
  if (now < this.startDate)                              return 'SCHEDULED';
  if (now >= this.startDate && now <= this.endDate)      return 'ONGOING';
  return 'COMPLETED';
};

module.exports = mongoose.model('Election', electionSchema);
