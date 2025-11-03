const crypto = require('crypto');
const Client = require('../models/client.model');
const AuthCode = require('../models/authcode.model');

// ABC website redirects clients to this URL to process with login/reg
exports.authorize = async (req, res) => {
    try {
        const { client_id, redirect_uri, code_challenge, response_type, state, scope } = req.query;

        // Validate response_type
        if (response_type !== 'code') {
            return res.status(400).json({ 
                error: 'unsupported_response_type',
                error_description: 'Only authorization code flow is supported' 
            });
        }

        // Validate client_id
        const client = await Client.findOne({ client_id });
        if (!client) {
            return res.status(400).json({ 
                error: 'invalid_client',
                error_description: 'Invalid client_id' 
            });
        }

        // Validate redirect_uri
        if (!client.redirect_uris.includes(redirect_uri)) {
            return res.status(400).json({ 
                error: 'invalid_request',
                error_description: 'Invalid redirect_uri' 
            });
        }

        // Validate code_challenge (PKCE required)
        if (!code_challenge) {
            return res.status(400).json({ 
                error: 'invalid_request',
                error_description: 'code_challenge is required for PKCE' 
            });
        }

        // Check if user is logged in
        if (!req.session.userId) {
            req.session.authRequest = {
                client_id,
                redirect_uri,
                code_challenge,
                state,
                scope: scope || 'profile email'
            };
            
            return res.redirect('/login');
        }

        // User is already logged in, generate authorization code
        const code = crypto.randomBytes(32).toString('hex');
        
        // Save auth code to database
        const authCode = new AuthCode({
            code,
            client_id,
            user_id: req.session.userId,
            redirect_uri,
            code_challenge,
            scope: scope || 'profile email',
            expires_at: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
        });
        
        await authCode.save();

        // Build redirect URL with authorization code
        const redirectUrl = new URL(redirect_uri);
        redirectUrl.searchParams.append('code', code);
        if (state) {
            redirectUrl.searchParams.append('state', state);
        }

        delete req.session.authRequest;

        return res.redirect(redirectUrl.toString());

    } catch (error) {
        console.error('Authorization error:', error);
        return res.status(500).json({ 
            error: 'server_error',
            error_description: 'Internal server error' 
        });
    }
};