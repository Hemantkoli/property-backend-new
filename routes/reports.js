const express = require('express');
const Plot = require('../models/Plot');
const Agent = require('../models/Agent');
const GSTBill = require('../models/GSTBill');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Sales report
router.get('/sales', auth, authorize(['Admin', 'Accountant']), async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;
    
    let filter = {};
    if (req.user.role === 'Agent') {
      const agent = await Agent.findOne({ phone: req.user.mobile });
      if (agent) {
        filter.agentId = agent._id;
      }
    }
    
    if (startDate && endDate) {
      filter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    if (status && status !== 'all') {
      filter.status = status;
    }
    
    const plots = await Plot.find(filter)
      .populate('agentId', 'name phone')
      .populate('createdBy', 'name username')
      .sort({ createdAt: -1 });
    
    const summary = await Plot.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalPlots: { $sum: 1 },
          totalPurchase: { $sum: '$purchasePrice' },
          totalSale: { $sum: '$salePrice' },
          totalProfit: { $sum: '$profitLoss' }
        }
      }
    ]);
    
    res.json({
      plots,
      summary: summary[0] || {
        totalPlots: 0,
        totalPurchase: 0,
        totalSale: 0,
        totalProfit: 0
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Agent commission report
router.get('/agent-commission', auth, authorize(['Admin', 'Accountant']), async (req, res) => {
  try {
    let matchFilter = {};
    if (req.user.role === 'Agent') {
      const agent = await Agent.findOne({ phone: req.user.mobile });
      if (agent) {
        matchFilter._id = agent._id;
      }
    }

    const agents = await Agent.aggregate([
      { $match: matchFilter },
      {
        $lookup: {
          from: 'plots',
          localField: '_id',
          foreignField: 'agentId',
          as: 'plots'
        }
      },
      {
        $addFields: {
          totalSales: {
            $size: {
              $filter: {
                input: '$plots',
                cond: { $eq: ['$$this.status', 'Sold'] }
              }
            }
          },
          totalCommission: {
            $sum: {
              $map: {
                input: {
                  $filter: {
                    input: '$plots',
                    cond: { $eq: ['$$this.status', 'Sold'] }
                  }
                },
                in: {
                  $multiply: ['$$this.salePrice', { $divide: ['$commissionRate', 100] }]
                }
              }
            }
          }
        }
      },
      { $match: { isActive: true } },
      { $sort: { totalCommission: -1 } }
    ]);
    
    res.json(agents);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Profit/Loss report
router.get('/profit-loss', auth, authorize(['Admin', 'Accountant']), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let filter = { status: 'Sold' };
    if (req.user.role === 'Agent') {
      const agent = await Agent.findOne({ phone: req.user.mobile });
      if (agent) {
        filter.agentId = agent._id;
      }
    }
    
    if (startDate && endDate) {
      filter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    const profitLossData = await Plot.aggregate([
      { $match: filter },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          totalProfit: { $sum: '$profitLoss' },
          totalSales: { $sum: 1 },
          avgProfit: { $avg: '$profitLoss' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);
    
    res.json(profitLossData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;