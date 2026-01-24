import { prisma } from "../database/index.js";
import { ApiError } from "./api-error.js";
import { ApiResponse } from "./api-response.js";
import { cookieOptions } from "./cookie-options.js";
import {
    generateAccessToken,
    generateRefreshToken,
    sanitizeUser
} from "./user.methods.js"; // Import the helpers we created earlier

export const generateAccesandRefreshTokens = async (userId) => {
    try {
        const user = await prisma.user.update({
            where: { id: userId },
            data: {
                tokenVersion: { increment: 1 }
            }
        });

        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);

        return { accessToken, refreshToken };
    } catch (error) {
        console.error("Token Generation Error:", error);
        throw new ApiError(500, "Something went wrong while generating refresh and access token");
    }
};

export const setCookies = async (res, user, message) => {
    const { accessToken, refreshToken } = await generateAccesandRefreshTokens(
        user.id
    );

    if (user) {
        return res
            .status(200)
            .cookie("accessToken", accessToken, cookieOptions)
            .cookie("refreshToken", refreshToken, cookieOptions)
            .json(
                new ApiResponse(200, {
                    user: sanitizeUser(user),
                    accessToken,
                    refreshToken,
                    message: message || "",
                })
            );
    }
};