import { Router } from "express";
import {
 wallpaperFetch
} from "../controllers/wallpaper-fetch.controller.js";

const router = Router();

router.route("/wallpapers").get(wallpaperFetch);

export default router;