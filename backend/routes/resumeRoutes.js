const express = require('express');
const router = express.Router();
const { uploadResume, createResume, getResumes, getResumeById, updateResume, deleteResume } = require('../controllers/resumeController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(protect); // All resume routes protected

router.post('/upload', upload.single('resume'), uploadResume);
router.post('/', createResume);
router.get('/', getResumes);
router.get('/:id', getResumeById);
router.put('/:id', updateResume);
router.delete('/:id', deleteResume);

module.exports = router;
