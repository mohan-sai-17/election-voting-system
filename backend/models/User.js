const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

/**
 * User model — represents Booth Officers and Admins.
 * Voters are stored separately in the Voter model.
 */
const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  username: { type: String, required: true, unique: true, trim: true },
  password: { type: String, required: true },
  role:     { type: String, enum: ['ADMIN', 'OFFICER'], default: 'OFFICER' },
  boothId:  { type: String, trim: true },
  createdAt:{ type: Date, default: Date.now },
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10);
  }
  next();
});

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model('User', userSchema);
