const mongoose = require('mongoose');
const env = require("./environment");
const DBConnection = async () => {
    try {
        const connection = await mongoose.connect(env.MONGODB_URL);
        
        console.log('Database connected', connection.connection.name);
    } catch (error) {
        console.log("Database Connection Failed:", error.message);
        process.exit(1);
    }
};

module.exports = DBConnection;