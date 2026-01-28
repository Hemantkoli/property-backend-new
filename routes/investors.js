const express = require('express');
const Investor = require('../models/Investor');

const router = express.Router();

// Get all investors
router.get('/', async (req, res) => {
  try {
    const investors = await Investor.find({ isActive: true }).sort({ name: 1 });
    res.json({
      success: true,
      investors: investors
    });
  } catch (error) {
    console.error('❌ Error fetching investors:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get investor by ID
router.get('/:id', async (req, res) => {
  try {
    const investor = await Investor.findById(req.params.id);
    if (!investor) {
      return res.status(404).json({
        success: false,
        error: 'Investor not found'
      });
    }
    res.json({
      success: true,
      investor: investor
    });
  } catch (error) {
    console.error('❌ Error fetching investor:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Create new investor
router.post('/', async (req, res) => {
  try {
    console.log('📝 Creating new investor with data:', JSON.stringify(req.body, null, 2));
    
    // Check if mobile already exists
    const existingInvestor = await Investor.findOne({ mobile: req.body.mobile });
    if (existingInvestor) {
      return res.status(400).json({
        success: false,
        error: 'Investor with this mobile number already exists'
      });
    }

    const investor = new Investor(req.body);
    await investor.save();
    
    console.log('✅ Investor created successfully:', investor._id);
    res.status(201).json({
      success: true,
      message: 'Investor created successfully',
      investor: investor
    });
  } catch (error) {
    console.error('❌ Error creating investor:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Update investor
router.put('/:id', async (req, res) => {
  try {
    console.log('📝 Updating investor:', req.params.id);
    
    // Check if mobile already exists (if being changed)
    if (req.body.mobile) {
      const existingInvestor = await Investor.findOne({
        mobile: req.body.mobile,
        _id: { $ne: req.params.id }
      });
      if (existingInvestor) {
        return res.status(400).json({
          success: false,
          error: 'Investor with this mobile number already exists'
        });
      }
    }

    const investor = await Investor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!investor) {
      return res.status(404).json({
        success: false,
        error: 'Investor not found'
      });
    }

    console.log('✅ Investor updated successfully');
    res.json({
      success: true,
      message: 'Investor updated successfully',
      investor: investor
    });
  } catch (error) {
    console.error('❌ Error updating investor:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Delete investor (soft delete)
router.delete('/:id', async (req, res) => {
  try {
    console.log('🗑️ Deleting investor:', req.params.id);
    
    const investor = await Investor.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!investor) {
      return res.status(404).json({
        success: false,
        error: 'Investor not found'
      });
    }

    console.log('✅ Investor deleted successfully');
    res.json({
      success: true,
      message: 'Investor deleted successfully',
      investor: investor
    });
  } catch (error) {
    console.error('❌ Error deleting investor:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Bulk send message to investors
router.post('/message/send', async (req, res) => {
  try {
    const { investorIds, message, festival } = req.body;
    
    console.log(`📤 Sending ${festival || 'custom'} message to ${investorIds?.length || 0} investors`);
    
    // Get investors
    const investors = await Investor.find({ _id: { $in: investorIds } });
    
    // Here you can integrate with your SMS/WhatsApp service
    // For now, just return success
    res.json({
      success: true,
      message: `Message sent to ${investors.length} investors`,
      investors: investors
    });
  } catch (error) {
    console.error('❌ Error sending message:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
