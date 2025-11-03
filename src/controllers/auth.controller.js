const bcrypt = require('bcryptjs');
const User = require('../models/user.model');

// Show login page
exports.showLogin = (req, res) => {
    res.render('login', { 
        error: null,
        email: ''
    });
};

// Show register page
exports.showRegister = (req, res) => {
    res.render('register', { 
        error: null,
        email: '',
        name: ''
    });
};

// Handle login
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.render('login', {
                error: 'Email and password are required',
                email
            });
        }

        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.render('login', {
                error: 'Invalid email or password',
                email
            });
        }

        // Verify password
        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            return res.render('login', {
                error: 'Invalid email or password',
                email
            });
        }

        // Create session
        req.session.userId = user._id;

        // Check if there's a pending OAuth authorization request
        if (req.session.authRequest) {
            // Redirect back to authorize endpoint to complete OAuth flow
            const { client_id, redirect_uri, code_challenge, state, scope } = req.session.authRequest;
            const queryParams = new URLSearchParams({
                client_id,
                redirect_uri,
                code_challenge,
                response_type: 'code',
                scope
            });
            if (state) queryParams.append('state', state);
            
            return res.redirect(`/authorize?${queryParams.toString()}`);
        }

        // No OAuth request, redirect to dashboard or home
        return res.redirect('/dashboard');

    } catch (error) {
        console.error('Login error:', error);
        return res.render('login', {
            error: 'An error occurred. Please try again.',
            email: req.body.email
        });
    }
};

// Handle registration
exports.register = async (req, res) => {
    try {
        const { name, email, password, confirmPassword } = req.body;

        // Validate input
        if (!name || !email || !password || !confirmPassword) {
            return res.render('register', {
                error: 'All fields are required',
                name,
                email
            });
        }

        // Check password match
        if (password !== confirmPassword) {
            return res.render('register', {
                error: 'Passwords do not match',
                name,
                email
            });
        }

        // Check password length
        if (password.length < 6) {
            return res.render('register', {
                error: 'Password must be at least 6 characters',
                name,
                email
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.render('register', {
                error: 'Email already registered',
                name,
                email
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = new User({
            name,
            email,
            password: hashedPassword
        });

        await user.save();

        // Create session
        req.session.userId = user._id;

        // Check if there's a pending OAuth authorization request
        if (req.session.authRequest) {
            const { client_id, redirect_uri, code_challenge, state, scope } = req.session.authRequest;
            const queryParams = new URLSearchParams({
                client_id,
                redirect_uri,
                code_challenge,
                response_type: 'code',
                scope
            });
            if (state) queryParams.append('state', state);
            
            return res.redirect(`/authorize?${queryParams.toString()}`);
        }

        // No OAuth request, redirect to dashboard
        return res.redirect('/dashboard');

    } catch (error) {
        console.error('Registration error:', error);
        return res.render('register', {
            error: 'An error occurred. Please try again.',
            name: req.body.name,
            email: req.body.email
        });
    }
};

// Handle logout
exports.logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err);
        }
        res.redirect('/login');
    });
};

// Simple dashboard (for testing)
exports.dashboard = async (req, res) => {
    const user = await User.findById(req.session.userId).select('-password');
    res.render('dashboard', { user });
};