const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { isAuthenticated } = require('../middleware/auth.middleware');

// Public routes
router.get('/login', authController.showLogin);
router.post('/login', authController.login);

router.get('/register', authController.showRegister);
router.post('/register', authController.register);

// Protected routes
router.get('/dashboard', isAuthenticated, authController.dashboard);
router.post('/logout', isAuthenticated, authController.logout);

module.exports = router;