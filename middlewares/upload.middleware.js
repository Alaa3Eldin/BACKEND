const multer = require('multer');
const path = require('path');

const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedTypes = ['.jpg', '.jpeg', '.png'];
    if (allowedTypes.includes(ext)) {
        cb(null, true);
    } else {
        return cb(new Error('Invalid file type must be (.jpg, .jpeg, .png)'), false);
    }
};

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    },
});
const MB = 1024 * 1024

const upload = multer({ storage, fileFilter, limits: { fileSize: MB * 5 }});

module.exports = upload;