import { Router } from "express";
import {
    wallpaperFetch,
    categoryData
} from "../controllers/wallpaper-fetch.controller.js";
import { wallpaperUpload } from "../controllers/wallpaper-upload.controller.js";

const router = Router();

router.route("/wallpapers")
    .get(wallpaperFetch)
    .post(wallpaperUpload);
router.route("/categories").get(categoryData);

export default router;