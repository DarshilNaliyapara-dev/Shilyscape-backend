import express from "express";
import cors from "cors";
import cookirParser from "cookie-parser";

const app = express();

import WallpaperFetch from "./routes/Image.route.js";
app.use("/api/v1", WallpaperFetch);

export { app };
