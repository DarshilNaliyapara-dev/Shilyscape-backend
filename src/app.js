import express from "express";
import cookirParser from "cookie-parser";
import wallpaperRoute from "./routes/wallpaper.route.js";
import userRoute from "./routes/user.route.js";
import cors from 'cors';

const app = express();
app.use(cors({
  origin: ['http://localhost:3000', 'https://wallpaper-carousel-production.up.railway.app'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));
app.use(
  express.json({
    limit: "20kb",
  })
);
app.use(
  express.urlencoded({
    extended: true,
    limit: "16kb",
  })
);
app.use(express.static("public"));
app.use(cookirParser()); // <--- CRITICAL: allows req.cookies to work

app.use(express.json());
app.use("/api/v1", wallpaperRoute);
app.use("/api/v1/auth", userRoute);

export { app };

