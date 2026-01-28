const mongoose = require('mongoose');

const automaticMessageSchema = new mongoose.Schema({
  festival: {
    type: String,
    required: true,
    enum: [
      'Diwali',
      'Gudhi Padwa',
      'Makar Sankranti',
      'Holi',
      'Ganesh Chaturthi',
      'Navratri',
      'Dussehra',
      'New Year',
      'Shravan',
      'Christmas',
      'Birthday',
      'Anniversary'
    ]
  },
  festivalDate: {
    month: { type: Number, required: true }, // 1-12
    date: { type: Number, required: true }   // 1-31
  },
  messageStyle: {
    type: String,
    enum: ['Emotional', 'Professional', 'Creative'],
    default: 'Professional'
  },
  messageTemplate: {
    type: String,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  companyName: {
    type: String,
    default: 'SOMANING KOLI'
  },
  companyTagline: {
    type: String,
    default: 'Samarth Developers Pro Pvt. Ltd.'
  },
  companyContact: {
    type: String,
    default: ''
  },
  sendVia: {
    type: [String],
    enum: ['WhatsApp', 'SMS', 'Email'],
    default: ['WhatsApp']
  },
  lastSentDate: {
    type: Date,
    default: null
  },
  recipientCount: {
    type: Number,
    default: 0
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

module.exports = mongoose.model('AutomaticMessage', automaticMessageSchema);
