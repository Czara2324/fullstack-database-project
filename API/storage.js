const multer = require('multer'); // multer is a node.js middleware for handling multipart/form-data, which is primarily used for uploading files

// Multer configuration for file uploads to store images 
const storage = multer.diskStorage({ 
    // Set the destination folder for uploaded files
    destination: (req, file, cb) => cb(null, 'public'), // 'public' is the folder where uploaded files will be stored
    // Set the filename of the uploaded file//
    filename: (req, file, cb) =>{
        cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, "_"));
        // Date.now() returns the current timestamp in milliseconds, and file.originalname is the original name of the uploaded file
        // The replace() method is used to replace all spaces in the original name with underscores
        // The resulting filename will be a combination of the current timestamp and the original name
    }
});
// create the upload middleware using the storage configuration
const upload = multer({ storage: storage });
// export the upload middleware for use in other parts of the application
module.exports = upload;