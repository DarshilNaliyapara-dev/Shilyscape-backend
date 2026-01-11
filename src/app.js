import express from "express";
import wallpaperFetch from "./routes/Image.route.js";

const app = express();

app.use(express.json()); 
// ---------------------

// (Optional) If you are sending data via HTML forms, you might also need this:
app.use(express.urlencoded({ extended: true }));
app.use("/api/v1", wallpaperFetch);

export { app };
