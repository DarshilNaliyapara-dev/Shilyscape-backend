import express from "express";

const app = express();

import wallpaperFetch from "./routes/Image.route.js";
app.use("/api/v1", wallpaperFetch);

export { app };
