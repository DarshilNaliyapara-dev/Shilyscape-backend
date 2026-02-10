import { Router } from "express";
import {
    wallpaperFetch,
    getCategoryData
} from "../controllers/wallpaper-fetch.controller.js";
import { wallpaperUpload } from "../controllers/wallpaper-upload.controller.js";
import { upload } from "../middleware/multer.middleware.js";
import { uploadLimiter } from "../middleware/upload-ratelimit.middleware.js";
import { Auth } from "../middleware/auth.middleware.js";
import { isAdmin, isModerator } from "../middleware/role-check.middleware.js";
import { getLikeCount, likeWallpaper } from "../controllers/like.controller.js";
import { addWallpaper, createCollection, deleteCollection, getCollections, getCollectionWallpapers, removeWallpaper, updateCollection } from "../controllers/collection.controller.js";

const wallpaperRoute = Router();

wallpaperRoute.route("/wallpapers")
    .get(wallpaperFetch)
    .post(Auth, isModerator, uploadLimiter, upload.single("file"), wallpaperUpload);

wallpaperRoute.route("/categories")
    .get(getCategoryData);

wallpaperRoute.route("/wallpapers/:wallpaperId/like")
    .post(Auth, likeWallpaper);

wallpaperRoute.route("/wallpapers/:wallpaperId/likes/count")
    .get(getLikeCount);

wallpaperRoute.route("/users/:userId/collections/create")
    .post(Auth, createCollection);

wallpaperRoute.route("/users/:userId/collections/:collectionId/update")
    .post(Auth, updateCollection);

wallpaperRoute.route("/users/:userId/collections/:collectionId/delete")
    .post(Auth, deleteCollection);

wallpaperRoute.route("/users/:userId/collections")
    .get(Auth, getCollections);

wallpaperRoute.route("/users/:userId/collections/:collectionId/wallpapers")
    .get(Auth, getCollectionWallpapers);

wallpaperRoute.route("/users/:userId/collections/:collectionId/wallpapers/add")
    .post(Auth, addWallpaper);

wallpaperRoute.route("/users/:userId/collections/:collectionId/wallpapers/remove")
    .post(Auth, removeWallpaper);

export default wallpaperRoute;