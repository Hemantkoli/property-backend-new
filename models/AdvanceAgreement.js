const mongoose = require('mongoose');

const advanceAgreementSchema = new mongoose.Schema({
  // Developer Info
  developerName: {
    type: String,
    required: true,
    trim: true
  },
  developerCompany: {
    type: String,
    default: 'SOMANING KOLI'
  },
  developerGSTIN: {
    type: String,
    default: '27DNJPK9124G1ZR'
  },
  developerPhone: {
    type: String,
    required: true
  },
  developerEmail: {
    type: String,
    trim: true
  },

  // Receiver/Seller Info (Land Owner or Broker)
  receiverName: {
    type: String,
    required: true,
    trim: true
  },
  receiverType: {
    type: String,
    enum: ['Land Owner', 'Broker', 'Property Owner'],
    required: true
  },
  receiverPhone: {
    type: String,
    required: true
  },
  receiverEmail: {
    type: String,
    trim: true
  },
  receiverAddress: {
    type: String,
    trim: true
  },

  // Property Details
  village: {
    type: String,
    required: true,
    trim: true
  },
  surveyNo: {
    type: String,
    trim: true
  },
  area: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },

  // Financial Details
  finalDecidedAmount: {
    type: Number,
    required: true,
    min: 0
  },
  advanceGivenAmount: {
    type: Number,
    required: true,
    min: 0
  },
  remainingAmount: {
    type: Number,
    min: 0
  },
  paymentMode: {
    type: String,
    enum: ['Cash', 'Cheque', 'Bank Transfer', 'NEFT', 'RTGS'],
    default: 'Cash'
  },
  chequeNo: {
    type: String,
    trim: true
  },
  bankDetails: {
    accountHolder: String,
    accountNumber: String,
    bankName: String,
    ifscCode: String
  },

  // Agreement Terms
  advanceType: {
    type: String,
    enum: ['Refundable', 'Non-Refundable', 'Adjustable'],
    default: 'Adjustable'
  },
  advanceCondition: {
    type: String,
    trim: true,
    default: 'The advance amount is adjustable against the final sale price. In case of deal failure, advance will be refunded as per terms and conditions.'
  },
  validityPeriod: {
    type: Number, // in days
    default: 30
  },
  validityEndDate: {
    type: Date,
    default: function() {
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + (this.validityPeriod || 30));
      return endDate;
    }
  },
  
  // Additional Terms
  propertyInspectionRights: {
    type: Boolean,
    default: true
  },
  documentVerificationRights: {
    type: Boolean,
    default: true
  },
  negotiationAllowed: {
    type: Boolean,
    default: false
  },
  additionalTerms: {
    type: String,
    trim: true
  },

  // Status & Tracking
  date: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['Active', 'Completed', 'Cancelled', 'Pending'],
    default: 'Active'
  },
  dealClosed: {
    type: Boolean,
    default: false
  },
  dealClosedDate: {
    type: Date,
    default: null
  },
  
  // Document & Signature
  developerSignaturePath: {
    type: String,
    trim: true
  },
  receiverSignaturePath: {
    type: String,
    trim: true
  },
  memoNumber: {
    type: String,
    unique: true,
    sparse: true
  },

  // Remarks
  remarks: {
    type: String,
    trim: true
  },

  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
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

// Auto-calculate remaining amount
advanceAgreementSchema.pre('save', function(next) {
  if (this.finalDecidedAmount && this.advanceGivenAmount) {
    this.remainingAmount = this.finalDecidedAmount - this.advanceGivenAmount;
  }
  
  // Set validity end date based on validity period
  if (this.validityPeriod && !this.validityEndDate) {
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + this.validityPeriod);
    this.validityEndDate = endDate;
  }

  // Generate memo number if not exists
  if (!this.memoNumber) {
    const timestamp = Date.now();
    this.memoNumber = `ADV-AGR-${timestamp}`;
  }

  next();
});

module.exports = mongoose.model('AdvanceAgreement', advanceAgreementSchema);
