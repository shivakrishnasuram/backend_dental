const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
    // patientId: {
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: 'User',
    //     required: true
    // },
    patientName: {
        type: String,
        required: true
    },
    age: {
        type: Number,
        required: true,
    },
    problemDescription: {
        type: String,
        required: true,
    },
    originalImageLink: {
        type: String,
        required: true,
    },
    annotatedImageLink: {
        type: String,
        default: null,
    },
    pdfReportLink: {
        type: String,
        default: null,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Submissiondetails', submissionSchema);