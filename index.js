import dotenv from "dotenv";
dotenv.config();
import connectMongoDB from "./src/database/connect-mongo.js";

connectMongoDB()
  .then(() => {})
  .catch((err) => {
    console.log("MongoDB Connection Error", err);
  });