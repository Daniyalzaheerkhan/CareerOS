const express = require('express');
const router = express.Router();
const { matchResume, generateCoverLetter, generateInterviewPrep, generateCareerRoadmap } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/match', matchResume);
router.post('/cover-letter', generateCoverLetter);
router.post('/interview', generateInterviewPrep);
router.post('/career-roadmap', generateCareerRoadmap);

module.exports = router;
