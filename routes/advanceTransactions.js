const express = require('express');
const Payment = require('../models/Payment');
const Plot = require('../models/Plot'); // Add Plot model import
const { sendPaymentConfirmation } = require('../services/paymentConfirmationService');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Create advance transaction with auto messaging
router.post('/', auth, async (req, res) => {
  try {
    const {
      customerName,
      customerPhone,
      customerEmail,
      plotNumber,
      village,
      location: area,
      amount,
      transactionType,
      category,
      paymentMode,
      transactionDate,
      description,
      notes
    } = req.body;

    // Find or create plot for plotId
    let plot = null;
    if (plotNumber) {
      // Try to find existing plot by plotNumber
      plot = await Plot.findOne({ plotNumber: plotNumber });
      
      // If plot doesn't exist, create a new one with minimal data
      if (!plot) {
        plot = new Plot({
          plotNumber: plotNumber,
          village: village || 'Unknown',
          area: area || '',
          location: area || '',
          surveyNo: plotNumber, // Use plotNumber as surveyNo if not provided
          purchasePrice: 0,
          salePrice: 0,
          transactionDate: transactionDate ? new Date(transactionDate) : new Date(),
          status: 'Reserved', // Mark as reserved since advance is paid
          sellerName: 'Company', // Default seller name
          createdBy: req.user._id
        });
        await plot.save();
      }
    }

    // Create payment record with correct field mappings
    const payment = new Payment({
      plotId: plot ? plot._id : null, // Set plotId from found/created plot
      customerName,
      customerPhone,
      customerEmail,
      plotNumber: plotNumber || 'N/A',
      paymentType: transactionType || 'Advance In', // Map transactionType to paymentType
      amount,
      date: transactionDate ? new Date(transactionDate) : new Date(),
      paymentMode: paymentMode || 'Cash',
      status: 'Received', // Changed from 'Completed' to 'Received' (valid enum value)
      description,
      createdBy: req.user._id
    });

    // Add notes if provided
    if (notes) {
      payment.notes = typeof notes === 'string' ? notes : JSON.stringify(notes);
    }

    await payment.save();

    // Prepare data for messaging
    const paymentData = {
      _id: payment._id,
      amount: payment.amount,
      paymentMode: payment.paymentMode,
      date: payment.date,
      customerName: payment.customerName,
      customerPhone: payment.customerPhone,
      customerEmail: payment.customerEmail
    };

    const plotData = {
      plotNumber: payment.plotNumber,
      village: village || 'Unknown',
      area: area || ''
    };

    // Parse notes to get deal amount and balance
    let dealAmount = 0;
    let balance = 0;
    try {
      const notesData = typeof payment.notes === 'string' ? JSON.parse(payment.notes || '{}') : payment.notes;
      dealAmount = notesData.dealAmount || 0;
      balance = notesData.balance || 0;
    } catch (e) {
      // Notes might not be JSON, use default values
    }

    const customerData = {
      name: payment.customerName,
      phone: payment.customerPhone,
      email: payment.customerEmail
    };

    // Send auto messages (WhatsApp + Email)
    let emailSent = false;
    let whatsappSent = false;
    let memoUrl = null;

    try {
      const messageResult = await sendPaymentConfirmation(paymentData, customerData, plotData, dealAmount, balance);
      emailSent = messageResult.emailSent || false;
      whatsappSent = messageResult.whatsappSent || false;
      memoUrl = messageResult.memoUrl || null;
    } catch (messageError) {
      console.error('Error sending auto messages:', messageError);
      // Don't fail the payment creation if messaging fails
    }

    res.status(201).json({
      success: true,
      message: 'Advance transaction created successfully',
      transaction: payment,
      emailSent,
      whatsappSent,
      memoUrl
    });

  } catch (error) {
    console.error('Error creating advance transaction:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to create advance transaction'
    });
  }
});

// Get advance transactions
router.get('/', auth, async (req, res) => {
  try {
    const { search, startDate, endDate } = req.query;

    let filter = {
      paymentType: 'Advance In', // Changed from transactionType to paymentType
      category: 'Advance Received'
    };

    // Date range filter
    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    // Search filter
    if (search) {
      filter.$or = [
        { customerName: { $regex: search, $options: 'i' } },
        { village: { $regex: search, $options: 'i' } },
        { plotNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const transactions = await Payment.find(filter)
      .populate('plotId', 'plotNumber village area') // Populate plotId
      .populate('createdBy', 'name username')
      .sort({ date: -1 });

    res.json({
      success: true,
      transactions
    });

  } catch (error) {
    console.error('Error fetching advance transactions:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch advance transactions'
    });
  }
});

module.exports = router;