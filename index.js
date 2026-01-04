import dotenv from "dotenv";
dotenv.config();
import { app } from "./src/app.js";
import connectMongoDB from "./src/database/connect-mongo.js";

connectMongoDB()
  .then(() => {
    app.listen(process.env.PORT, () => {
      console.log(
        `Server is running on: ${process.env.APP_URI}:${process.env.PORT}`
      );
    });
  })
  .catch((err) => {
    console.log("MongoDB Connection Error", err);
  });