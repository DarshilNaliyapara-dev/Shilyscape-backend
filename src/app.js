import express from "express";
import wallpaperFetch from "./routes/Image.route.js";
import cors from 'cors';

const app = express();

app.use(cors());

app.use(cors({
  origin: ['http://localhost:3000', 'https://wallpaper-carousel-production.up.railway.app'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/v1", wallpaperFetch);

export { app };

