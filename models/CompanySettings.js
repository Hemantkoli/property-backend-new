const mongoose = require('mongoose');

const companySettingsSchema = new mongoose.Schema({
  // Company Information
  companyName: {
    type: String,
    required: true,
    trim: true,
    default: 'Your Company Name'
  },
  companyAddress: {
    street: {
      type: String,
      trim: true
    },
    
    city: {
      type: String,
      trim: true
    },
    state: {
      type: String,
      trim: true
    },
    pinCode: {
      type: String,
      trim: true
    },
    country: {
      type: String,
      trim: true,
      default: 'India'
    }
  },
  
  // Contact Information
  companyPhone: {
    type: String,
    trim: true
  },
  companyEmail: {
    type: String,
    trim: true,
    lowercase: true
  },
  companyWebsite: {
    type: String,
    trim: true
  },
  
  // Branding Assets
  logoUrl: {
    type: String,
    default: null
  },
  logoBase64: {
    type: String,
    default: null
  },
  signatureUrl: {
    type: String,
    default: null
  },
  signatureBase64: {
    type: String,
    default: null
  },
  
  // Theme Settings
  theme: {
    primaryColor: {
      type: String,
      default: '#3B82F6'
    },
    secondaryColor: {
      type: String,
      default: '#10B981'
    },
    accentColor: {
      type: String,
      default: '#F59E0B'
    },
    backgroundColor: {
      type: String,
      default: '#F9FAFB'
    },
    textColor: {
      type: String,
      default: '#1F2937'
    },
    fontFamily: {
      type: String,
      default: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif'
    },
    fontSize: {
      small: { type: String, default: '12px' },
      medium: { type: String, default: '14px' },
      large: { type: String, default: '16px' }
    }
  },
  
  // Invoice Settings
  invoiceSettings: {
    headerLogoSize: {
      width: { type: Number, default: 150 },
      height: { type: Number, default: 150 }
    },
    showSignature: {
      type: Boolean,
      default: true
    },
    invoicePrefix: {
      type: String,
      default: 'INV'
    },
    showCompanyDetails: {
      type: Boolean,
      default: true
    },
    invoiceFooterText: {
      type: String,
      default: 'Thank you for your business!'
    }
  },
  
  // System Settings
  gstNumber: {
    type: String,
    trim: true
  },
  panNumber: {
    type: String,
    trim: true
  },
  bankAccount: {
    accountHolder: String,
    bankName: String,
    accountNumber: String,
    ifscCode: String,
    accountType: String
  },
  
  // Role-based settings (what features each role can access)
  rolePermissions: {
    Admin: {
      canAccessSettings: { type: Boolean, default: true },
      canManageUsers: { type: Boolean, default: true },
      canViewReports: { type: Boolean, default: true },
      canExport: { type: Boolean, default: true },
      canManageBranding: { type: Boolean, default: true }
    },
    Accountant: {
      canAccessSettings: { type: Boolean, default: true },
      canManageUsers: { type: Boolean, default: false },
      canViewReports: { type: Boolean, default: true },
      canExport: { type: Boolean, default: true },
      canManageBranding: { type: Boolean, default: false }
    },
    Agent: {
      canAccessSettings: { type: Boolean, default: false },
      canManageUsers: { type: Boolean, default: false },
      canViewReports: { type: Boolean, default: false },
      canExport: { type: Boolean, default: true },
      canManageBranding: { type: Boolean, default: false }
    },
    Engineer: {
      canAccessSettings: { type: Boolean, default: false },
      canManageUsers: { type: Boolean, default: false },
      canViewReports: { type: Boolean, default: true },
      canExport: { type: Boolean, default: false },
      canManageBranding: { type: Boolean, default: false }
    }
  },
  
  // Metadata
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.models.CompanySettings || mongoose.model('CompanySettings', companySettingsSchema);
