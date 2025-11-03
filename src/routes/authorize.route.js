const express = require('express');
const router = express.Router();
const authorizeController = require('../controllers/authorize.controller');

// OAuth Authorization endpoint
// Example: /authorize?client_id=abc123&redirect_uri=https://abc.com/callback&code_challenge=xyz&response_type=code
router.get('/authorize', authorizeController.authorize);

module.exports = router;