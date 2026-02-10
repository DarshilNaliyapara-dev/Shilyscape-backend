import { Router } from "express";
import {
    accessTokenRefresh,
    getAllUsers,
    getCurrentUser,
    loginUser,
    logoutUser,
    registerUser,
    updateUser,
} from "../controllers/user.controller.js";
import { upload } from "../middleware/multer.middleware.js";
import { Auth } from "../middleware/auth.middleware.js";
import { isAdmin } from "../middleware/role-check.middleware.js";
const userRoute = Router();
userRoute.route("/register").post(
    upload.fields([
        {
            name: "avatar",
            maxCount: 1,
        },
    ]),
    registerUser
);

userRoute.route("/login").post(loginUser);
userRoute.route("/logout").post(Auth, logoutUser);
userRoute.route("/update-profile").post(
    Auth,
    upload.fields([
        {
            name: "avatar",
            maxCount: 1,
        },
    ]),
    updateUser
);
userRoute.route("/refresh-token").post(accessTokenRefresh);
userRoute.route("/me").get(Auth, getCurrentUser);
userRoute.route("/users").get(Auth, isAdmin, getAllUsers)
export default userRoute;