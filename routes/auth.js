const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Userdetails = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Patient registration route
router.post('/register', async (req, res) => {
    const { name, email, password } = req.body;
    try {
        let user = await Userdetails.findOne({ email });
        if (user) {
            return res.status(400).json({ msg: 'User already exists' });
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        user = new Userdetails({ name, email, password: hashedPassword, role: 'patient' });
        await user.save();
        res.status(201).json({ msg: 'Patient registered successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Admin registration route (should be protected or used once)
router.post('/register/admin', async (req, res) => {
    const { name, email, password } = req.body;
    try {
        let user = await Userdetails.findOne({ email });
        if (user) {
            return res.status(400).json({ msg: 'Admin user already exists' });
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        user = new Userdetails({ name, email, password: hashedPassword, role: 'admin' });
        await user.save();
        res.status(201).json({ msg: 'Admin registered successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// User login route (for both patients and admins)
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await Userdetails.findOne({ email });
        if (!user) {
            return res.status(400).json({ msg: 'Invalid credentials' });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Invalid credentials' });
        }
        const payload = { user: { id: user.id, role: user.role } };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '8h' });
        res.json({ token, role: user.role });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Get authenticated user info
router.get('/me', auth(), async (req, res) => {
    try {
        const user = await Userdetails.findById(req.user.id).select('-password');
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
