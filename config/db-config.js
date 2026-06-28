const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

const dbconnection = async () => {
  const DB_CONNECT = process.env.DB_CONNECT;

  if (!DB_CONNECT) {
    throw new Error("DB_CONNECT is missing from environment variables");
  }

  try {
    await mongoose.connect(DB_CONNECT, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error(`DB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = dbconnection;
