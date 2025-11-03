const express = require('express');
const router = express.Router();
const clientController = require('../controllers/client.controller');
const { isAuthenticated } = require('../middleware/auth.middleware');

// UI Routes - Client Management Pages
router.get('/clients', isAuthenticated, clientController.showClients);
router.get('/clients/new', isAuthenticated, clientController.showCreateClient);
router.get('/clients/:client_id', isAuthenticated, clientController.showClientDetails);
router.post('/clients', isAuthenticated, clientController.createClient);
router.post('/clients/:client_id/delete', isAuthenticated, clientController.deleteClient);

// API Routes - JSON responses
router.get('/api/clients', isAuthenticated, clientController.getClientsAPI);
router.get('/api/clients/:client_id', isAuthenticated, clientController.getClientAPI);

module.exports = router;
