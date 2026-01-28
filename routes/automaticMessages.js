const express = require('express');
const AutomaticMessage = require('../models/AutomaticMessage');
const { sendFestivalMessages } = require('../services/automaticMessageService');

const router = express.Router();

// Get all automatic messages
router.get('/', async (req, res) => {
  try {
    const messages = await AutomaticMessage.find().sort({ festival: 1 });
    res.json({
      success: true,
      messages: messages
    });
  } catch (error) {
    console.error('❌ Error fetching automatic messages:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get message by ID
router.get('/:id', async (req, res) => {
  try {
    const message = await AutomaticMessage.findById(req.params.id);
    if (!message) {
      return res.status(404).json({
        success: false,
        error: 'Message not found'
      });
    }
    res.json({
      success: true,
      message: message
    });
  } catch (error) {
    console.error('❌ Error fetching message:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Create new automatic message
router.post('/', async (req, res) => {
  try {
    console.log('📝 Creating automatic message:', req.body.festival);
    
    const autoMsg = new AutomaticMessage(req.body);
    await autoMsg.save();
    
    console.log('✅ Automatic message created successfully');
    res.status(201).json({
      success: true,
      message: 'Automatic message created successfully',
      data: autoMsg
    });
  } catch (error) {
    console.error('❌ Error creating automatic message:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Update automatic message
router.put('/:id', async (req, res) => {
  try {
    console.log('📝 Updating automatic message:', req.params.id);
    
    const autoMsg = await AutomaticMessage.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!autoMsg) {
      return res.status(404).json({
        success: false,
        error: 'Message not found'
      });
    }
    
    console.log('✅ Automatic message updated successfully');
    res.json({
      success: true,
      message: 'Automatic message updated successfully',
      data: autoMsg
    });
  } catch (error) {
    console.error('❌ Error updating automatic message:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Delete automatic message
router.delete('/:id', async (req, res) => {
  try {
    console.log('🗑️ Deleting automatic message:', req.params.id);
    
    const autoMsg = await AutomaticMessage.findByIdAndDelete(req.params.id);
    
    if (!autoMsg) {
      return res.status(404).json({
        success: false,
        error: 'Message not found'
      });
    }
    
    console.log('✅ Automatic message deleted successfully');
    res.json({
      success: true,
      message: 'Automatic message deleted successfully'
    });
  } catch (error) {
    console.error('❌ Error deleting automatic message:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Send messages immediately (for testing or manual trigger)
router.post('/send/:festival', async (req, res) => {
  try {
    const festival = req.params.festival;
    console.log(`📤 Manual send triggered for: ${festival}`);
    
    const result = await sendFestivalMessages(festival);
    
    res.json({
      success: result.success,
      message: `Festival messages sent successfully`,
      data: result
    });
  } catch (error) {
    console.error('❌ Error sending festival messages:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Send to all festivals (testing)
router.post('/send-all', async (req, res) => {
  try {
    console.log('📤 Manual send triggered for all festivals');
    
    const result = await sendFestivalMessages();
    
    res.json({
      success: result.success,
      message: 'All festival messages sent successfully',
      data: result
    });
  } catch (error) {
    console.error('❌ Error sending all festival messages:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get festival date info
router.get('/info/dates', (req, res) => {
  const festivals = [
    { name: 'Diwali', month: 10, date: 1, description: 'Festival of Lights' },
    { name: 'Gudhi Padwa', month: 3, date: 21, description: 'Marathi New Year' },
    { name: 'Makar Sankranti', month: 1, date: 14, description: 'Harvest Festival' },
    { name: 'Holi', month: 3, date: 25, description: 'Festival of Colors' },
    { name: 'Ganesh Chaturthi', month: 8, date: 15, description: 'Ganesh Festival' },
    { name: 'Navratri', month: 9, date: 21, description: '9 Nights Festival' },
    { name: 'Dussehra', month: 10, date: 2, description: 'Victory over Evil' },
    { name: 'New Year', month: 1, date: 1, description: 'New Year' },
    { name: 'Shravan', month: 7, date: 21, description: 'Holy Month' },
    { name: 'Christmas', month: 12, date: 25, description: 'Christmas Day' }
  ];
  
  res.json({
    success: true,
    festivals: festivals
  });
});

module.exports = router;
