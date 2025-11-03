// This file sets up an Express.js server that listens for incoming HTTP requests.

// Imported necessary modules
require('dotenv').config(); // Load environment variables from .env file
const express = require('express');
const app = express();
const cors = require('cors');
const bodyParser = require('body-parser');
const port = 3000;

const itemRoutes = require('./routes/itemRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const userRoutes = require('./routes/users');

app.use(cors());// enable CORS
app.use(bodyParser.json()); // parse JSON requests
app.use(express.static('public')); // serve static files from the 'public' directory
app.use('/public', express.static('public')); //serves static files from the public directory, prefixing the URL with /public.

app.use('/items', itemRoutes); //handles HTTP requests related to items
app.use('/categories', categoryRoutes); //handles HTTP requests related to categories
app.use('/users', userRoutes);
 
// start the server
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});