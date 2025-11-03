// This code sets up a router for user authentication, including sign-up and sign-in routes.
// It uses bcrypt for password hashing and JWT for token generation.
// The sign-up route validates the input, hashes the password, and stores the user in the database.
// The sign-in route validates the input, checks the user's credentials, and generates a JWT token
// if the credentials are valid. It also handles errors and returns appropriate responses.
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const db = require('../db');

const usersRouter = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'jwt_secret'; // Use environment variable or default value

//Sign-up Route
usersRouter.post('/sign-up',[
    body('first_name')
        .notEmpty()
        .withMessage('First name is required.')
        .trim()
        .escape(),
    body('last_name')
        .notEmpty()
        .withMessage('Last name is required.')
        .trim()
        .escape(),
    body('email')
        .isEmail()
        .withMessage('Please enter a valid email address.')
        .normalizeEmail(),
    body('password')
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters long.'),
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const first_name = req.body.first_name;
    const last_name = req.body.last_name;
    const email = req.body.email;
    const password = req.body.password;

    // hash the password
    const hashedPassword = bcrypt.hashSync(password, 10);

    // insert the new user into the database
    db.query('INSERT INTO users (first_name, last_name, email, password) VALUES (?, ?, ?, ?)', [first_name, last_name, email, hashedPassword], (err, results) => {
        if (err) {
            console.log(err);
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ error: 'Email already exists' });
            }
            return res.status(500).json({ error: 'Database error' });
        }
        //success response
        return res.status(201).json({ message: 'User successfully registered', userId: results.insertId });
    });
});

//Sign-in Route
usersRouter.post('/sign-in',
    [ 
        body('email')
            .isEmail()
            .withMessage('Invalid email format.')
            .normalizeEmail(),
        body('password')
            .notEmpty()
            .withMessage('Password is required.')
    ], async(req, res) => {

    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const email = req.body.email;
    const password = req.body.password;

    try {
        const [userRecord] = await db
            .promise()
            .query("SELECT * FROM users WHERE email = ?", [email]);

        if (userRecord.length === 0) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        const user = userRecord[0];

        // Compare the provided password with the hashed password in the database
        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const token = jwt.sign({ 
            id: user.id,
            email: user.email,
            first_name: user.first_name,
            last_name: user.last_name
        }, JWT_SECRET, { expiresIn: '24h' });

        // Return the token and user info to the client
        return res.status(200).json({ 
            message: 'Sign-in successful',
            token: token,
            user: {
                id: user.id,
                email: user.email,
                first_name: user.first_name,
                last_name: user.last_name
            }
        });
    } catch (error) {
        console.error('Sign-in error:', error);
        return res.status(500).json({ error: 'Server error during sign-in' });
    }
});

// Token verification route (useful for frontend)
usersRouter.get('/verify', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }
        
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // Get fresh user data
        const [userRecord] = await db
            .promise()
            .query("SELECT id, email, first_name, last_name FROM users WHERE id = ?", [decoded.id]);
            
        if (userRecord.length === 0) {
            return res.status(401).json({ error: 'User not found' });
        }
        
        return res.status(200).json({ 
            valid: true,
            user: userRecord[0]
        });
    } catch (error) {
        console.error('Token verification error:', error);
        return res.status(401).json({ error: 'Invalid token' });
    }
});

module.exports = usersRouter;