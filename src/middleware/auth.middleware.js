import { User } from "../models/user.model.js";
import { ApiError } from "../utils/api-error.js";
import { ApiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";
import jwt from "jsonwebtoken";

export const Auth = asyncHandler(async (req, res, next) => {
  try {
    const token =
      req.cookies?.AccessToken ||
      req.header("Authorization")?.replace("Bearer", "").trim();
    if (!token) {
      return res.status(401).json(new ApiResponse(401, "Unauthorized Request!!"));
    }
    const decodedtoekn = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    const user = await User.findById(decodedtoekn?._id).select(
      "-password -refreshToken"
    );

    if (!user) {
      throw new ApiResponse(401, "Invalid Access Token");
    }
    req.user = user;
    next();
  } catch (error) {
    throw new ApiResponse(401, error?.message || "invalid Accesstoken");
  }
});
