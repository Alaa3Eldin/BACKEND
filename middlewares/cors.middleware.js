const cors = require('cors');

const allowedOrigins = [
  'http://localhost:4200',
  'http://127.0.0.1:4200', 
];

const corsOptions = {
    origin: function (origin, callback) {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new Error('CORS Policy: Origin not allowed'));
    },
    credentials: true,
    methds: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}

module.exports = cors(corsOptions);