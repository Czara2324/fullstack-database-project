//import necessary modules
const express = require('express');
const categoryRouter = express.Router();
const db = require('../db');

// GET all categories
// defines a route for handling GET requests to the root URL ('/') of the categories endpoint
categoryRouter.get('/', (req, res) => {
  //sends a query to the database
  db.query('SELECT * FROM categories', (err, results) => {
    if (err) return res.status(500).json({ error: err });
    // sends the results of the query back to the client as a JSON object
    res.json(results);
  });
});

module.exports = categoryRouter;
