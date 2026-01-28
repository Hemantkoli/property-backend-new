const express = require('express');
const router = express.Router();
const CompanySettings = require('../models/CompanySettings');
const auth = require('../middleware/auth');

// Get company settings
router.get('/', async (req, res) => {
  try {
    let settings = await CompanySettings.findOne().populate('createdBy lastModifiedBy', 'username name role');
    
    // If no settings exist, create default ones
    if (!settings) {
      settings = new CompanySettings({
        companyName: 'Property Management Company',
        isActive: true
      });
      await settings.save();
    }
    
    res.json(settings);
  } catch (error) {
    console.error('Error fetching company settings:', error);
    res.status(500).json({ error: 'Failed to fetch company settings' });
  }
});

// Update company settings (Admin only)
router.put('/', auth, authorize(['Admin']), async (req, res) => {
  try {
    // Check if user has admin role
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Only Admin can modify company settings' });
    }

    const updateData = req.body;
    updateData.lastModifiedBy = req.user._id;

    let settings = await CompanySettings.findOne();

    if (!settings) {
      settings = new CompanySettings(updateData);
      settings.createdBy = req.user._id;
    } else {
      Object.assign(settings, updateData);
    }

    await settings.save();
    
    // Populate references for response
    await settings.populate('createdBy lastModifiedBy', 'username name role');
    
    res.json({
      success: true,
      message: 'Company settings updated successfully',
      data: settings
    });
  } catch (error) {
    console.error('Error updating company settings:', error);
    res.status(500).json({ error: 'Failed to update company settings', details: error.message });
  }
});

// Get specific company setting
router.get('/section/:section', async (req, res) => {
  try {
    const { section } = req.params;
    const settings = await CompanySettings.findOne();

    if (!settings) {
      return res.status(404).json({ error: 'Company settings not found' });
    }

    if (settings[section]) {
      res.json(settings[section]);
    } else {
      res.status(400).json({ error: `Invalid section: ${section}` });
    }
  } catch (error) {
    console.error('Error fetching company settings section:', error);
    res.status(500).json({ error: 'Failed to fetch company settings section' });
  }
});

// Update logo
router.post('/upload/logo', auth, authorize(['Admin']), async (req, res) => {
  try {
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Only Admin can upload logo' });
    }

    const { logoBase64 } = req.body;

    if (!logoBase64) {
      return res.status(400).json({ error: 'Logo data required' });
    }

    let settings = await CompanySettings.findOne();
    if (!settings) {
      settings = new CompanySettings();
      settings.createdBy = req.user._id;
    }

    settings.logoBase64 = logoBase64;
    settings.lastModifiedBy = req.user._id;
    await settings.save();

    res.json({
      success: true,
      message: 'Logo uploaded successfully',
      data: settings
    });
  } catch (error) {
    console.error('Error uploading logo:', error);
    res.status(500).json({ error: 'Failed to upload logo', details: error.message });
  }
});

// Upload signature
router.post('/upload/signature', auth, authorize(['Admin']), async (req, res) => {
  try {
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Only Admin can upload signature' });
    }

    const { signatureBase64 } = req.body;

    if (!signatureBase64) {
      return res.status(400).json({ error: 'Signature data required' });
    }

    let settings = await CompanySettings.findOne();
    if (!settings) {
      settings = new CompanySettings();
      settings.createdBy = req.user._id;
    }

    settings.signatureBase64 = signatureBase64;
    settings.lastModifiedBy = req.user._id;
    await settings.save();

    res.json({
      success: true,
      message: 'Signature uploaded successfully',
      data: settings
    });
  } catch (error) {
    console.error('Error uploading signature:', error);
    res.status(500).json({ error: 'Failed to upload signature', details: error.message });
  }
});

// Update theme settings
router.put('/theme', auth, authorize(['Admin']), async (req, res) => {
  try {
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Only Admin can modify theme settings' });
    }

    const { theme } = req.body;

    let settings = await CompanySettings.findOne();
    if (!settings) {
      settings = new CompanySettings();
      settings.createdBy = req.user._id;
    }

    if (theme) {
      settings.theme = { ...settings.theme, ...theme };
    }

    settings.lastModifiedBy = req.user._id;
    await settings.save();

    res.json({
      success: true,
      message: 'Theme settings updated successfully',
      data: settings.theme
    });
  } catch (error) {
    console.error('Error updating theme:', error);
    res.status(500).json({ error: 'Failed to update theme', details: error.message });
  }
});

// Get role permissions
router.get('/permissions/:role', async (req, res) => {
  try {
    const { role } = req.params;
    const settings = await CompanySettings.findOne();

    if (!settings) {
      return res.status(404).json({ error: 'Company settings not found' });
    }

    if (settings.rolePermissions[role]) {
      res.json(settings.rolePermissions[role]);
    } else {
      res.status(400).json({ error: `Invalid role: ${role}` });
    }
  } catch (error) {
    console.error('Error fetching role permissions:', error);
    res.status(500).json({ error: 'Failed to fetch role permissions' });
  }
});

// Update role permissions (Admin only)
router.put('/permissions/:role', auth, authorize(['Admin']), async (req, res) => {
  try {
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ error: 'Only Admin can modify role permissions' });
    }

    const { role } = req.params;
    const permissions = req.body;

    let settings = await CompanySettings.findOne();
    if (!settings) {
      settings = new CompanySettings();
      settings.createdBy = req.user._id;
    }

    if (settings.rolePermissions[role]) {
      settings.rolePermissions[role] = { ...settings.rolePermissions[role], ...permissions };
    } else {
      return res.status(400).json({ error: `Invalid role: ${role}` });
    }

    settings.lastModifiedBy = req.user._id;
    await settings.save();

    res.json({
      success: true,
      message: `Permissions for ${role} updated successfully`,
      data: settings.rolePermissions[role]
    });
  } catch (error) {
    console.error('Error updating role permissions:', error);
    res.status(500).json({ error: 'Failed to update role permissions', details: error.message });
  }
});

module.exports = router;
