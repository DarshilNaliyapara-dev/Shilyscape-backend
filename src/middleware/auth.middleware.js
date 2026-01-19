import { User } from "../models/user.model.js";
import { ApiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";
import jwt from "jsonwebtoken";

export const Auth = asyncHandler(async (req, res, next) => {
  try {
    const token =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace(/^Bearer\s+/, "");

    if (!token) {
      return res.status(401).json(
        new ApiResponse(401, null, "Unauthorized Request")
      );
    }

    const decodedtoken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    const user = await User.findById(decodedtoken?._id);

    if (!user) {
      return res.status(401).json(
        new ApiResponse(401, null, "User not found")
      );
    }

    if (decodedtoken.iat * 1000 < user.tokenVersion) {
        return res.status(401).send("Token has been revoked. Please login again.");
    }
    req.user = user;
    next();
  } catch (error) {
    const statusCode = 401;
    let message = error?.message || "Invalid Access Token";

    if (error.name === "TokenExpiredError") {
        message = "Token Expired";
    }

    return res.status(statusCode).json(
        new ApiResponse(statusCode, null, message)
    );
  }
});