const Resume = require('../models/Resume');
const aiService = require('../services/aiService');
const { extractTextFromPDF } = require('../utils/pdfParser');
const fs = require('fs');

exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a PDF file' });
    }

    const filePath = req.file.path;
    let parsedData = {};
    
    try {
      const rawText = await extractTextFromPDF(filePath);
      // Parse using AI
      parsedData = await aiService.parseResume(rawText);
    } catch (parseError) {
      console.warn('AI Parsing failed:', parseError);
      // Cleanup file if parsing fails
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(500).json({ message: 'AI Parsing Failed. Please verify your GEMINI_API_KEY.', error: parseError.message });
    }

    // Save to database
    const resume = await Resume.create({
      user: req.user.id,
      name: req.file.originalname,
      personalInfo: {
        fullName: parsedData?.fullName || '',
        email: parsedData?.email || '',
        phone: parsedData?.phone || '',
        location: parsedData?.location || ''
      },
      summary: parsedData?.summary || '',
      skills: parsedData?.skills || [],
      experience: parsedData?.experience || [],
      education: parsedData?.education || [],
      projects: parsedData?.projects || [],
      fileUrl: filePath,
      atsScore: parsedData?.atsScore || 0,
      isParsed: !!parsedData?.fullName
    });

    res.status(201).json(resume);
  } catch (error) {
    console.error('Upload Error:', error);
    // Cleanup file if it exists and database creation failed
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: 'Failed to process resume: ' + error.message });
  }
};

exports.createResume = async (req, res) => {
  try {
    const resume = await Resume.create({
      ...req.body,
      user: req.user.id
    });
    res.status(201).json(resume);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(resumes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getResumeById = async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user.id });
    if (!resume) return res.status(404).json({ message: 'Resume not found' });
    res.json(resume);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateResume = async (req, res) => {
  try {
    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true }
    );
    res.json(resume);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user.id });
    if (!resume) return res.status(404).json({ message: 'Resume not found' });
    
    // Delete file if it exists
    if (resume.fileUrl && fs.existsSync(resume.fileUrl)) {
      fs.unlinkSync(resume.fileUrl);
    }
    
    await resume.deleteOne();
    res.json({ message: 'Resume deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
