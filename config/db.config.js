const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const connection = await mongoose.connect(process.env.MONGO_URI);
        console.log(`mongoDB connected successfully with server ${connection.connection.host} and port ${connection.connection.port}`)
    } catch (error) {
        console.log(error.message);
        process.exit(1);
    }
}

module.exports = connectDB;