const aiService = require('../services/aiService');
const Resume = require('../models/Resume');

exports.matchResume = async (req, res) => {
  try {
    const { resumeId, jobDescription } = req.body;
    
    const resume = await Resume.findOne({ _id: resumeId, user: req.user.id });
    if (!resume) return res.status(404).json({ message: 'Resume not found' });

    const analysis = await aiService.matchResumeWithJD(resume, jobDescription);
    res.json(analysis);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.generateCoverLetter = async (req, res) => {
  try {
    const { resumeId, jobDescription, companyName, position, tone } = req.body;
    
    const resume = await Resume.findOne({ _id: resumeId, user: req.user.id });
    if (!resume) return res.status(404).json({ message: 'Resume not found' });

    const prompt = `
      Generate a ${tone || 'professional'} cover letter for the position of ${position} at ${companyName}.
      
      Job Description:
      ${jobDescription}

      Resume Context:
      ${JSON.stringify(resume.personalInfo)}
      ${resume.summary}
      Skills: ${resume.skills.join(', ')}
      Recent Experience: ${JSON.stringify(resume.experience[0])}
    `;

    const coverLetter = await aiService.generateText(prompt);
    res.json({ coverLetter });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.generateInterviewPrep = async (req, res) => {
  try {
    const { resumeId, jobDescription } = req.body;
    
    const resume = await Resume.findOne({ _id: resumeId, user: req.user.id });
    const prompt = `
      As an expert Interview Coach, generate targeted interview prep for this candidate based on the job description.
      
      Return a JSON object with EXACTLY these categories as keys:
      - technicalQuestions (array of {question, answer})
      - behavioralQuestions (array of {question, answer})
      - hrQuestions (array of {question, answer})

      Job Description:
      ${jobDescription}

      Candidate Resume:
      ${resume ? JSON.stringify(resume.skills) : 'No resume provided'}
    `;

    const interviewPrep = await aiService.generateJson(prompt);
    res.json(interviewPrep);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.generateCareerRoadmap = async (req, res) => {
  try {
    const { resumeId } = req.body;
    const resume = await Resume.findOne({ _id: resumeId, user: req.user.id });
    
    const prompt = `
      Based on the following resume, generate a career roadmap.
      
      Return a JSON object with EXACTLY these categories as keys:
      - careerPaths (an array of objects, where each object has "title" string and "fit" number 0-100)
      - missingSkills (an array of objects, where each object has "name" string and "gap" number 0-100)
      
      Resume:
      ${JSON.stringify(resume ? resume.skills : 'No resume provided')}
      Experience: ${JSON.stringify(resume ? resume.experience : 'None')}
    `;

    const roadmap = await aiService.generateJson(prompt);
    res.json(roadmap);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
