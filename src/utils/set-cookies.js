import { User } from "../models/user.model.js";
import { ApiError } from "./api-error.js";
import { ApiResponse } from "./api-response.js";

export const generateAccesandRefreshTokens = async (userId) => {
    try {
        const user = await User.findById(userId);
        const accessToken = await user.generateAccessToken();
        const refreshToken = await user.generateRefreshToken();
        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave: false });
        return { accessToken, refreshToken };
    } catch (error) {
        throw new ApiError(500, "Something went wrong while generating refresh and access token");
    }
};

export const setCookies = async (res, user, message) => {
    const { accessToken, refreshToken } = await generateAccesandRefreshTokens(
        user._id
    );

    const options = {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        path: "/"
    };

    if (user) {
        res
            .status(200)
            .cookie("accessToken", accessToken, options)
            .cookie("refreshToken", refreshToken, options)
            .json(
                new ApiResponse(200, {
                    user: user,
                    message: message || "",
                    accessToken: accessToken,
                })
            );
    }
}