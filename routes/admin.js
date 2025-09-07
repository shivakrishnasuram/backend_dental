const express = require('express');
const auth = require('../middleware/auth');
const Submissiondetails = require('../models/Submission');
const { cloudinary } = require('../config/cloudinary');
const PDFDocument = require('pdfkit');
const streamifier = require('streamifier');
const router = express.Router();

// Get all patient submissions for admin
router.get('/submissions', auth('admin'), async (req, res) => {
    try {
        const submissions = await Submissiondetails.find();
        res.json(submissions);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Admin uploads annotated image
router.put('/annotate/:id', auth('admin'), async (req, res) => {
    const { annotatedImageBase64 } = req.body;
    const submissionId = req.params.id;

    try {
        const result = await cloudinary.uploader.upload(`data:image/png;base64,${annotatedImageBase64}`, {
            folder: 'dental-portal/annotated',
        });
        const submission = await Submissiondetails.findByIdAndUpdate(
            submissionId,
            { annotatedImageLink: result.secure_url },
            { new: true }
        );
        res.json(submission);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Generate and upload PDF report
router.post('/report/:id', auth('admin'), async (req, res) => {
    const submissionId = req.params.id;
    try {
        const submission = await Submissiondetails.findById(submissionId);
        if (!submission) {
            return res.status(404).json({ msg: 'Submission not found' });
        }

        const doc = new PDFDocument();
        let pdfStream = streamifier.createReadStream(doc);

        // Create a promise to handle the Cloudinary upload
        const pdfUploadPromise = new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream({ folder: 'dental-portal/reports' }, (error, result) => {
                if (error) return reject(error);
                resolve(result);
            });
            pdfStream.pipe(uploadStream);
        });

        // Add content to the PDF
        doc.fontSize(20).text('Patient Dental Report', { align: 'center' });
        doc.moveDown();
        doc.fontSize(14).text(`Patient Name: ${submission.patientName}`);
        doc.text(`Age: ${submission.age}`);
        doc.text(`Problem Description: ${submission.problemDescription}`);
        doc.moveDown();

        // Add images and links
        doc.text('Original Image:');
        doc.fillColor('blue').text(submission.originalImageLink, { link: submission.originalImageLink });
        doc.moveDown(0.5);

        if (submission.annotatedImageLink) {
            doc.text('Annotated Image:');
            doc.fillColor('blue').text(submission.annotatedImageLink, { link: submission.annotatedImageLink });
            doc.moveDown(0.5);
        }

        // Check if the image exists and embed it
        if (submission.annotatedImageLink) {
            const annotatedImage = await new Promise((resolve, reject) => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.onerror = reject;
                img.src = submission.annotatedImageLink;
            });
            doc.image(annotatedImage, { fit: [500, 500] });
            doc.moveDown();
        }

        doc.end();

        const pdfResult = await pdfUploadPromise;
        submission.pdfReportLink = pdfResult.secure_url;
        await submission.save();

        res.json({ msg: 'PDF report generated and uploaded', pdfUrl: submission.pdfReportLink });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;