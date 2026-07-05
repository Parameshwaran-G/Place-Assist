const Resume = require('../models/Resume');
const { parseResume } = require('../services/parserService');
const fs = require('fs');
const path = require('path');

/**
 * @desc    Upload and parse a new resume
 * @route   POST /api/resume/upload
 * @access  Private
 */
exports.uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF or DOCX file' });
    }

    // Extracted file details
    const fileName = req.file.originalname;
    const filePath = req.file.path;
    const fileType = req.file.mimetype;
    const fileSize = req.file.size;

    // Parse the resume to text
    let extractedText = '';
    try {
      extractedText = await parseResume(filePath);
    } catch (parseError) {
      // Clean up uploaded file if parsing fails
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      return res.status(500).json({ success: false, message: `Failed to parse file text: ${parseError.message}` });
    }

    // Check if the user already has a resume uploaded
    let resume = await Resume.findOne({ user: req.user.id });

    if (resume) {
      // Delete old physical file
      if (fs.existsSync(resume.filePath)) {
        try {
          fs.unlinkSync(resume.filePath);
        } catch (err) {
          console.error('Failed to delete old physical file:', err.message);
        }
      }

      // Update existing record
      resume.fileName = fileName;
      resume.filePath = filePath;
      resume.fileType = fileType;
      resume.fileSize = fileSize;
      resume.extractedText = extractedText;
      await resume.save();
    } else {
      // Create new record
      resume = await Resume.create({
        user: req.user.id,
        fileName,
        filePath,
        fileType,
        fileSize,
        extractedText,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Resume uploaded and parsed successfully',
      resume: {
        id: resume._id,
        fileName: resume.fileName,
        fileSize: resume.fileSize,
        fileType: resume.fileType,
        uploadedAt: resume.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current user's resume metadata
 * @route   GET /api/resume
 * @access  Private
 */
exports.getResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ user: req.user.id }).select('-extractedText');
    if (!resume) {
      return res.status(200).json({ success: true, resume: null });
    }

    res.status(200).json({
      success: true,
      resume,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete/Replace resume
 * @route   DELETE /api/resume
 * @access  Private
 */
exports.deleteResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ user: req.user.id });
    if (!resume) {
      return res.status(404).json({ success: false, message: 'No resume found to delete' });
    }

    // Delete the physical file from server disk
    if (fs.existsSync(resume.filePath)) {
      fs.unlinkSync(resume.filePath);
    }

    // Delete record from DB
    await resume.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Resume deleted successfully from server storage',
    });
  } catch (error) {
    next(error);
  }
};
