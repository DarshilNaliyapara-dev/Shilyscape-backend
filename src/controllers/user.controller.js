import { prisma } from "../database/index.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ApiError } from "../utils/api-error.js";
import { ApiResponse } from "../utils/api-response.js";
import { uploadOnCloudinary } from "../utils/file-upload.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs"; // Import bcrypt directly
import { generateAccesandRefreshTokens, setCookies } from "../utils/set-cookies.js";
import { isPasswordCorrect, sanitizeUser } from "../utils/user.methods.js"; // Import helper methods
import { cookieOptions } from "../utils/cookie-options.js";

const registerUser = asyncHandler(async (req, res, _) => {
    const { userName, email, password, displayName } = req.body;

    if ([email, password, displayName, userName].some((field) => field?.trim() === "")) {
        throw new ApiError(400, "All fields are required!");
    }

    const usernameRegex = /^[a-z][a-z0-9_]*$/;
    if (!usernameRegex.test(userName)) {
        return res.status(400).json({
            message: "Username must start with a letter and can only contain letters, numbers, and underscores."
        });
    }

    const existingUser = await prisma.user.findFirst({
        where: {
            OR: [
                { email: email },
                { userName: userName }
            ]
        }
    });

    if (existingUser) {
        let errorMessage = "";
        if (existingUser.email === email && existingUser.userName === userName) {
            errorMessage = "Email and Username already exist";
        } else if (existingUser.email === email) {
            errorMessage = "User with this Email already exists";
        } else {
            errorMessage = "User with this Username already exists";
        }
        return res.status(409).json({ message: errorMessage });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
        data: {
            userName,
            displayName,
            email,
            password: hashedPassword,
            avatarUrl: ""
        }
    });

    if (!newUser) {
        throw new ApiError(500, "Something went wrong while registering user");
    }

    await setCookies(res, newUser, "Registration Successful!!");
});

const loginUser = asyncHandler(async (req, res, _) => {
    const { email, password } = req.body;

    if (!email) {
        throw new ApiError(400, "Email required!");
    }

    const user = await prisma.user.findUnique({
        where: { email: email }
    });

    if (!user) {
        return res.status(404).json({ message: "User does not exist" });
    }

    const isValid = await isPasswordCorrect(user.password, password);

    if (!isValid) {
        return res.status(401).json({ message: "Incorrect password" });
    }

    await setCookies(res, user, "Login Success!!");
});

const logoutUser = asyncHandler(async (req, res, _) => {
    await prisma.user.update({
        where: { id: req.user.id },
        data: { tokenVersion: { increment: 1 } }
    });

  

    return res
        .status(200)
        .clearCookie("accessToken", cookieOptions)
        .clearCookie("refreshToken", cookieOptions)
        .json(new ApiResponse(200, { message: "Logout Successful!!!" }));
});

const updateUser = asyncHandler(async (req, res, _) => {
    try {
        const data = req.body;
        const userId = req.user.id;

        let avatarUrl = req.user.avatarUrl;

        if (req.files && Array.isArray(req.files.avatar) && req.files.avatar.length > 0) {
            const avatarLocalPath = req.files.avatar[0].path;
            const avatarCloud = await uploadOnCloudinary(avatarLocalPath);
            if (avatarCloud?.url) {
                avatarUrl = avatarCloud.url;
            }
        }

        const updateData = {
            displayName: data.displayName || req.user.displayName,
            avatarUrl: avatarUrl
        };

        if (data.password) {
            updateData.password = await bcrypt.hash(data.password, 10);
        }

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: updateData
        });

        res.json(new ApiResponse(200, sanitizeUser(updatedUser), "User updated successfully!!"));

    } catch (error) {
        res.status(500).json(
            new ApiResponse(500, null, {
                message: "Error while updating User",
                error: error.message
            })
        );
    }
});

const accessTokenRefresh = asyncHandler(async (req, res, _) => {
    try {
        const clientRefreshToken = req.cookies.refreshToken || req.body.refreshToken;

        if (!clientRefreshToken) {
            return res.status(401).json(new ApiError(401, "Unauthorized request"));
        }

        const decodedToken = jwt.verify(
            clientRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        );

        const user = await prisma.user.findUnique({
            where: { id: decodedToken.id }
        });

        if (!user) {
            return res.status(401).json(new ApiResponse(401, null, "Invalid refresh token!!"));
        }

        if (decodedToken.tokenVersion !== user.tokenVersion) {
            return res.status(401).json(new ApiResponse(401, null, "RefreshToken is expired or used"));
        }

        const { accessToken, refreshToken } = await generateAccesandRefreshTokens(user.id);

        return res
            .status(200)
            .cookie("accessToken", accessToken, cookieOptions)
            .cookie("refreshToken", refreshToken, cookieOptions)
            .json(new ApiResponse(200, { accessToken, refreshToken }, "AccessToken Refreshed Successfully"));

    } catch (error) {
        return res.status(500).json(
            new ApiError(500, "Error while Refresh Token", { error: error.message })
        );
    }
});

const getCurrentUser = asyncHandler(async (req, res, _) => {
    return res.status(200).json(new ApiResponse(200, sanitizeUser(req.user)));
});

const getAllUsers = asyncHandler(async (req, res, _) => {
    const users = await prisma.user.findMany();

    if (users.length === 0) {
        return res.status(404).json(new ApiResponse(404, null, "No Users found!!"));
    }

    const sanitizedUsers = users.map(user => sanitizeUser(user));

    return res
        .status(200)
        .json(new ApiResponse(200, sanitizedUsers, "Users fetched successfully"));
});

export {
    registerUser,
    loginUser,
    logoutUser,
    updateUser,
    accessTokenRefresh,
    getCurrentUser,
    getAllUsers
};