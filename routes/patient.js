const express = require('express');
const auth = require('../middleware/auth');
const Submissiondetails = require('../models/Submission');
const { upload } = require('../config/cloudinary');
const router = express.Router();
const mongoose = require('mongoose'); // <-- ADD THIS

// / api/patient/submit
router.post('/submit', auth('patient'), upload.single('teethPhoto'), async (req, res) => {
    const { patientName, age, problemDescription } = req.body;
    const originalImageLink = req.file.path;
    const patientId = req.user.id;

    try {
        const newSubmission = new Submissiondetails({
            patientId: patientId,
            patientName,
            age,
            problemDescription,
            originalImageLink,
        });
        console.log({ newSubmission })
        await newSubmission.save();
        res.status(201).json({ msg: 'Submission successful' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;


router.get('/submissions', auth('patient'), async (req, res) => {
    try {
      const submissions = await Submissiondetails.find({ patientId: req.user.id })
        .sort({ createdAt: -1 })
        .lean();
      res.status(200).json(submissions);
    } catch (err) {
      console.error('GET /submissions error:', err.message);
      res.status(500).send('Server error');
    }
  });
  

// Get patient's submissions
// router.get('/submissions', auth('patient'), async (req, res) => {
//     try {
//         const submissions = await Submission.find({ patientId: req.user.id });
//         console.log(submissions)
//         res.json(submissions);
//     } catch (err) {
//         console.error(err.message);
//         res.status(500).send('Server error');
//     }
// });
// const express = require('express');
// const mongoose = require('mongoose');
// const router = express.Router();
// const Submission = require('../models/Submission'); // adjust path
// const auth = require('../middleware/auth');         // adjust path



