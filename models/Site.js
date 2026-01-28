const mongoose = require('mongoose');

const siteSchema = new mongoose.Schema({
  siteName: {
    type: String,
    required: [true, 'Site name is required'],
    trim: true
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true
  },
  siteType: {
    type: String,
    enum: ['Residential', 'Commercial', 'Industrial', 'Mixed-use', 'Other'],
    required: true
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'Completed', 'On Hold'],
    default: 'Active'
  },
  startDate: {
    type: Date,
    required: true
  },
  estimatedEndDate: {
    type: Date
  },
  actualEndDate: {
    type: Date
  },
  estimatedBudget: {
    type: Number,
    required: true,
    min: 0
  },
  description: {
    type: String,
    trim: true
  },
  projectManager: {
    type: String,
    trim: true
  },
  contactPerson: {
    type: String,
    trim: true
  },
  contactPhone: {
    type: String,
    trim: true
  },
  contactEmail: {
    type: String,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt timestamp before saving
siteSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Site', siteSchema);
