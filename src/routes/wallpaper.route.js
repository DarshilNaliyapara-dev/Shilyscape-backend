import { Router } from "express";
import {
    wallpaperFetch,
    categoryData
} from "../controllers/wallpaper-fetch.controller.js";
import { wallpaperUpload } from "../controllers/wallpaper-upload.controller.js";

const wallpaperRoute = Router();

wallpaperRoute.route("/wallpapers")
    .get(wallpaperFetch)
    .post(wallpaperUpload);
wallpaperRoute.route("/categories").get(categoryData);

export default wallpaperRoute;