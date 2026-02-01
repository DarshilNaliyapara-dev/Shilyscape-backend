import { Router } from "express";
import {
    wallpaperFetch,
    categoryData
} from "../controllers/wallpaper-fetch.controller.js";
import { wallpaperUpload } from "../controllers/wallpaper-upload.controller.js";
import { upload } from "../middleware/multer.middleware.js";
import { uploadLimiter } from "../middleware/upload-ratelimit.middleware.js";
import { Auth } from "../middleware/auth.middleware.js";
import { isAdmin, isModerator } from "../middleware/role-check.middleware.js";

const wallpaperRoute = Router();

wallpaperRoute.route("/wallpapers").get(wallpaperFetch)
wallpaperRoute.route("/wallpapers").post(Auth, isModerator, uploadLimiter, upload.single("file"), wallpaperUpload);
wallpaperRoute.route("/categories").get(categoryData);

export default wallpaperRoute;