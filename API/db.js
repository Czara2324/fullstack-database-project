const mysql = require('mysql2'); 

// sets up a connection to the database
const db = mysql.createConnection({
    host: 'localhost',
    user: 'fashion_user',
    password: 'Password1',
    database: 'fashion_catalog',
    port: 8889
});

//The code calls the connect() method on the database connection object
// passing in a callback function that will be executed when the connection is established.
db.connect((err) => {
// If there is an error connecting to the database, it will be logged to the console
if (err) {
    console.error('Error connecting to fashion_catalog database:', err);
    return;
}
    console.log('✅Connected to database');
});

module.exports = db;