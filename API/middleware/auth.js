// Import the jsonwebtoken library, which is used for token-based authentication
const jwt = require('jsonwebtoken');

// Define the secret key used for signing and verifying JSON Web Tokens (JWTs)
const JWT_SECRET = process.env.JWT_SECRET || 'jwt_secret';

//Authentication middleware function
//This function checks if the request has a valid JWT token in the Authorization header
//If the token is valid, it extracts the user's ID and email from the token and adds them to the request object
function auth(req, res, next) {
  try {
    // Check if the Authorization header is present in the request
    const authHeader = req.headers.authorization;
    
    // If the header is missing or does not start with 'Bearer ', return an error response
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    // Extract the JWT token from the Authorization header
    const token = authHeader.split(' ')[1];
    
    // Verify the JWT token using the secret key
    // If the token is invalid or expired, this will throw an error
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Add the user's ID and email to the request object
    // This allows middleware functions to access the user's information
    req.userId = decoded.id;
    req.userEmail = decoded.email;
    
    // Call the next middleware function in the chain
    next();
  } catch (error) {
    // If an error occurs during token verification, log the error and return an error response
    console.error('Auth error:', error);
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// Export the authentication middleware function
module.exports = auth;