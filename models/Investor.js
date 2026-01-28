const mongoose = require('mongoose');

const investorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    default: ''
  },
  dob: {
    type: Date,
    default: null
  },
  anniversary: {
    type: Date,
    default: null
  },
  photo: {
    type: String,
    default: ''
  },
  mobile: {
    type: String,
    required: true,
    unique: true
  },
  whatsapp: {
    type: String,
    default: ''
  },
  email: {
    type: String,
    lowercase: true,
    default: ''
  },
  address: {
    type: String,
    default: ''
  },
  city: {
    type: String,
    default: ''
  },
  state: {
    type: String,
    default: ''
  },
  pin: {
    type: String,
    default: ''
  },
  country: {
    type: String,
    default: 'India'
  },
  investmentType: {
    type: String,
    default: ''
  },
  startDate: {
    type: Date,
    default: null
  },
  nextDueDate: {
    type: Date,
    default: null
  },
  notes: {
    type: String,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.model('Investor', investorSchema);
