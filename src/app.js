import express from "express";
import wallpaperRoute from "./routes/wallpaper.route.js";
import userRoute from "./routes/user.route.js";
import cors from 'cors';
import cookieParser from "cookie-parser"; // Fixed typo (was cookirParser)

const app = express();

// 1. Defined Allowed Origins
const allowedOrigins = [
  'http://localhost:3000',
  'https://shilyscape.vercel.app',
  'https://wallpaper-carousel-production.up.railway.app'
];

// 2. Use Robust CORS Configuration
app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);

    if (allowedOrigins.indexOf(origin) === -1) {
      return callback(new Error('The CORS policy for this site does not allow access from the specified Origin.'), false);
    }
    return callback(null, true);
  },
  credentials: true, // Allow cookies
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'], // Explicitly allow OPTIONS
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'], // Allow headers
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
app.use(cookieParser());

app.use("/api/v1", wallpaperRoute);
app.use("/api/v1/auth", userRoute);

export { app };

