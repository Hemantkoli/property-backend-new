const express = require('express');
const AdvanceAgreement = require('../models/AdvanceAgreement');
const { generateAdvanceAgreementPDF } = require('../services/advanceMemoService');

const router = express.Router();

// Get all advance agreements
router.get('/', async (req, res) => {
  try {
    const { status, receiverType, search } = req.query;

    let filter = {};
    if (status && status !== 'all') filter.status = status;
    if (receiverType && receiverType !== 'all') filter.receiverType = receiverType;
    
    if (search) {
      filter.$or = [
        { receiverName: { $regex: search, $options: 'i' } },
        { village: { $regex: search, $options: 'i' } },
        { memoNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const agreements = await AdvanceAgreement.find(filter).sort({ date: -1 });

    res.json({
      success: true,
      agreements: agreements
    });
  } catch (error) {
    console.error('❌ Error fetching agreements:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get agreement by ID
router.get('/:id', async (req, res) => {
  try {
    const agreement = await AdvanceAgreement.findById(req.params.id);
    
    if (!agreement) {
      return res.status(404).json({
        success: false,
        error: 'Agreement not found'
      });
    }

    res.json({
      success: true,
      agreement: agreement
    });
  } catch (error) {
    console.error('❌ Error fetching agreement:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Create new advance agreement
router.post('/', async (req, res) => {
  try {
    console.log('📝 Creating new advance agreement:', req.body.receiverName);

    const agreement = new AdvanceAgreement(req.body);
    await agreement.save();

    console.log('✅ Advance agreement created successfully');

    res.status(201).json({
      success: true,
      message: 'Advance agreement created successfully',
      agreement: agreement
    });
  } catch (error) {
    console.error('❌ Error creating agreement:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Update advance agreement
router.put('/:id', async (req, res) => {
  try {
    console.log('📝 Updating advance agreement:', req.params.id);

    const agreement = await AdvanceAgreement.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!agreement) {
      return res.status(404).json({
        success: false,
        error: 'Agreement not found'
      });
    }

    console.log('✅ Advance agreement updated successfully');

    res.json({
      success: true,
      message: 'Advance agreement updated successfully',
      agreement: agreement
    });
  } catch (error) {
    console.error('❌ Error updating agreement:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Delete advance agreement
router.delete('/:id', async (req, res) => {
  try {
    console.log('🗑️ Deleting advance agreement:', req.params.id);

    const agreement = await AdvanceAgreement.findByIdAndDelete(req.params.id);

    if (!agreement) {
      return res.status(404).json({
        success: false,
        error: 'Agreement not found'
      });
    }

    console.log('✅ Advance agreement deleted successfully');

    res.json({
      success: true,
      message: 'Advance agreement deleted successfully'
    });
  } catch (error) {
    console.error('❌ Error deleting agreement:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Generate PDF for agreement
router.post('/:id/generate-pdf', async (req, res) => {
  try {
    console.log('📄 Generating PDF for agreement:', req.params.id);

    const agreement = await AdvanceAgreement.findById(req.params.id);

    if (!agreement) {
      return res.status(404).json({
        success: false,
        error: 'Agreement not found'
      });
    }

    const pdfPath = await generateAdvanceAgreementPDF(agreement);

    res.json({
      success: true,
      message: 'PDF generated successfully',
      pdfPath: pdfPath,
      fileName: `Advance-Agreement-${agreement._id}.pdf`
    });
  } catch (error) {
    console.error('❌ Error generating PDF:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Mark deal as closed
router.post('/:id/close-deal', async (req, res) => {
  try {
    console.log('✅ Closing deal for agreement:', req.params.id);

    const agreement = await AdvanceAgreement.findByIdAndUpdate(
      req.params.id,
      {
        dealClosed: true,
        dealClosedDate: new Date(),
        status: 'Completed'
      },
      { new: true }
    );

    if (!agreement) {
      return res.status(404).json({
        success: false,
        error: 'Agreement not found'
      });
    }

    console.log('✅ Deal closed successfully');

    res.json({
      success: true,
      message: 'Deal closed successfully',
      agreement: agreement
    });
  } catch (error) {
    console.error('❌ Error closing deal:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get statistics
router.get('/stats/summary', async (req, res) => {
  try {
    const totalAgreements = await AdvanceAgreement.countDocuments();
    const activeAgreements = await AdvanceAgreement.countDocuments({ status: 'Active' });
    const completedDeals = await AdvanceAgreement.countDocuments({ dealClosed: true });

    const totalAdvanceGiven = await AdvanceAgreement.aggregate([
      { $group: { _id: null, total: { $sum: '$advanceGivenAmount' } } }
    ]);

    res.json({
      success: true,
      stats: {
        totalAgreements,
        activeAgreements,
        completedDeals,
        totalAdvanceGiven: totalAdvanceGiven[0]?.total || 0
      }
    });
  } catch (error) {
    console.error('❌ Error fetching stats:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
