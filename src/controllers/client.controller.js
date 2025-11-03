const crypto = require('crypto');
const Client = require('../models/client.model');

// Show clients list page
exports.showClients = async (req, res) => {
    try {
        const clients = await Client.find()
            .select('-client_secret')
            .sort({ createdAt: -1 });

        res.render('clients/list', { 
            clients,
            user: req.user 
        });
    } catch (error) {
        console.error('Show clients error:', error);
        res.status(500).send('Internal server error');
    }
};

// Show create client page
exports.showCreateClient = (req, res) => {
    res.render('clients/create', { 
        error: null,
        name: '',
        redirect_uris: '',
        user: req.user 
    });
};

// Show single client details page
exports.showClientDetails = async (req, res) => {
    try {
        const { client_id } = req.params;

        const client = await Client.findOne({ client_id });

        if (!client) {
            return res.status(404).send('Client not found');
        }

        res.render('clients/details', { 
            client,
            user: req.user 
        });
    } catch (error) {
        console.error('Show client details error:', error);
        res.status(500).send('Internal server error');
    }
};

// Create a new OAuth client
exports.createClient = async (req, res) => {
    try {
        const { name, redirect_uris } = req.body;

        // Validate input
        if (!name || !redirect_uris) {
            return res.render('clients/create', {
                error: 'Name and redirect URIs are required',
                name,
                redirect_uris,
                user: req.user
            });
        }

        // Parse redirect URIs (comma or newline separated)
        const uriList = redirect_uris
            .split(/[\n,]/)
            .map(uri => uri.trim())
            .filter(uri => uri.length > 0);

        if (uriList.length === 0) {
            return res.render('clients/create', {
                error: 'At least one redirect URI is required',
                name,
                redirect_uris,
                user: req.user
            });
        }

        // Validate redirect URIs format
        for (const uri of uriList) {
            try {
                new URL(uri);
            } catch (err) {
                return res.render('clients/create', {
                    error: `Invalid redirect URI: ${uri}`,
                    name,
                    redirect_uris,
                    user: req.user
                });
            }
        }

        // Generate client_id and client_secret
        const client_id = crypto.randomBytes(16).toString('hex');
        const client_secret = crypto.randomBytes(32).toString('hex');

        // Create client
        const client = new Client({
            client_id,
            client_secret,
            name,
            redirect_uris: uriList
        });

        await client.save();

        // Redirect to client details page
        return res.redirect(`/clients/${client_id}`);

    } catch (error) {
        console.error('Create client error:', error);
        return res.render('clients/create', {
            error: 'An error occurred. Please try again.',
            name: req.body.name,
            redirect_uris: req.body.redirect_uris,
            user: req.user
        });
    }
};

// Delete client
exports.deleteClient = async (req, res) => {
    try {
        const { client_id } = req.params;

        const client = await Client.findOneAndDelete({ client_id });

        if (!client) {
            return res.status(404).json({ error: 'Client not found' });
        }

        return res.redirect('/clients');

    } catch (error) {
        console.error('Delete client error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// API endpoints
exports.getClientsAPI = async (req, res) => {
    try {
        const clients = await Client.find()
            .select('-client_secret')
            .sort({ createdAt: -1 });

        return res.json({ clients });

    } catch (error) {
        console.error('Get clients API error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

exports.getClientAPI = async (req, res) => {
    try {
        const { client_id } = req.params;

        const client = await Client.findOne({ client_id });

        if (!client) {
            return res.status(404).json({ error: 'Client not found' });
        }

        return res.json({
            client: {
                client_id: client.client_id,
                client_secret: client.client_secret,
                name: client.name,
                redirect_uris: client.redirect_uris,
                created_at: client.createdAt
            }
        });

    } catch (error) {
        console.error('Get client API error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};
