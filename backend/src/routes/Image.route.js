import { Router } from "express";
import {
 WallpaperFetch
} from "../controllers/WallpaperFetch.controller.js";

const router = Router();

router.route("/wallpapers").get(WallpaperFetch);

export default router;