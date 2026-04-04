const express = require('express');
const router = express.Router();
const path = require('path');
const Resource = require('../models/Resource');
const Session = require('../models/Session');
const Booking = require('../models/Booking');
const checkToken = require('../middleware/auth');
const { uploadResource } = require('../config/upload');

// Upload a file resource — mentor only
router.post('/upload', checkToken, uploadResource.single('file'), async function(req, res) {
  try {
    var sessionId = req.body.sessionId;
    var title = req.body.title;
    var type = req.body.type || 'note';

    var session = await Session.findById(sessionId);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    if (session.mentorId !== req.user.id) return res.status(403).json({ message: 'Only the mentor can upload resources' });
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    // Build accessible URL
    var fileUrl = '/uploads/' + req.file.filename;

    var resource = await Resource.create({
      sessionId: sessionId,
      mentorId: req.user.id,
      type: type,
      title: title || req.file.originalname,
      url: fileUrl,
      publicId: req.file.filename,
      fileType: path.extname(req.file.originalname).toLowerCase()
    });

    res.status(201).json(resource);
  } catch (err) {
    console.error('Upload error:', err.message);
    res.status(500).json({ message: err.message || 'Upload failed' });
  }
});

// Add video link
router.post('/link', checkToken, async function(req, res) {
  try {
    var sessionId = req.body.sessionId;
    var title = req.body.title;
    var url = req.body.url;

    var session = await Session.findById(sessionId);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    if (session.mentorId !== req.user.id) return res.status(403).json({ message: 'Only the mentor can add resources' });
    if (!url) return res.status(400).json({ message: 'URL is required' });

    var resource = await Resource.create({
      sessionId: sessionId,
      mentorId: req.user.id,
      type: 'video',
      title: title || 'Video Link',
      url: url,
      fileType: 'link'
    });

    res.status(201).json(resource);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get resources — mentor or approved learner
router.get('/:sessionId', checkToken, async function(req, res) {
  try {
    var sessionId = req.params.sessionId;
    var session = await Session.findById(sessionId);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    var isMentor = session.mentorId === req.user.id;
    var booking = await Booking.findOne({ sessionId: sessionId, learnerId: req.user.id, status: 'approved' });

    if (!isMentor && !booking) {
      return res.status(403).json({ message: 'Only enrolled learners can access resources' });
    }

    var resources = await Resource.find({ sessionId: sessionId }).sort({ createdAt: -1 });
    res.json(resources);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete resource — mentor only
router.delete('/:id', checkToken, async function(req, res) {
  try {
    var resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ message: 'Resource not found' });
    if (resource.mentorId !== req.user.id) return res.status(403).json({ message: 'Not allowed' });

    // Delete local file if exists
    if (resource.publicId) {
      var filePath = path.join(__dirname, '..', 'uploads', resource.publicId);
      var fs = require('fs');
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await resource.deleteOne();
    res.json({ message: 'Resource deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
