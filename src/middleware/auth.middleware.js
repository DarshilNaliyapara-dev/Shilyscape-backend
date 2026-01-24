import { prisma } from "../database/index.js"; // Import your Prisma instance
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

    const user = await prisma.user.findUnique({
      where: {
        id: decodedtoken.id 
      }
    });
    
    if (!user) {
      return res.status(401).json(
        new ApiResponse(401, null, "User not found")
      );
    }

    if (decodedtoken.tokenVersion !== user.tokenVersion) {
      return res.status(401).send("Token has been revoked. Please login again.");
    }

    delete user.password;

    req.user = user;
    next();
  } catch (error) {
    const statusCode = 401;
    let message = error?.message || "Invalid Access Token";

    if (error.name === "TokenExpiredError") {
      message = "TokenExpired";
    }

    return res.status(statusCode).json(
      new ApiResponse(statusCode, null, message)
    );
  }
});