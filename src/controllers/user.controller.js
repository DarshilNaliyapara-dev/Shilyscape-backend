import { asyncHandler } from "../utils/async-handler.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/api-error.js";
import { ApiResponse } from "../utils/api-response.js";
import { uploadOnCloudinary } from "../utils/file-upload.js";
import jwt from "jsonwebtoken";
import { generateAccesandRefreshTokens, setCookies } from "../utils/set-cookies.js";


const registerUser = asyncHandler(async (req, res, _) => {
    const { userName, email, password, displayName } = req.body;

    if (
        [email, password, displayName, userName].some(
            (fields) => fields?.trim() === ""
        )
    ) {
        throw new ApiError(400, "All fields are required!");
    }
    const usernameRegex = /^[a-z][a-z0-9_]*$/;

    if (!usernameRegex.test(userName)) {
        return res.status(400).json({
            message: "Username must start with a letter and can only contain letters, numbers, and underscores."
        });
    }

    const existornot = await User.findOne({
        $or: [{ email }, { userName }],
    });

    if (existornot) {
        let errorMessage = "";

        const emailExists = existornot.email === email;
        const usernameExists = existornot.userName === userName;

        if (emailExists && usernameExists) {
            errorMessage = "Email and Username already exist";
        } else if (emailExists) {
            errorMessage = "User with this Email already exists";
        } else {
            errorMessage = "User with this Username already exists";
        }

        return res.status(409).json({ message: errorMessage });
    }

    const user = await User.create({
        userName,
        displayName,
        email,
        password,
        avatarUrl: ""
    });

    const createduser = await User.findById(user._id);

    if (!createduser) {
        throw new ApiError(500, "Somethig Went wrong while registring user");
    }

    setCookies(res,user, "Registration Successfull!!")
});

const loginUser = asyncHandler(async (req, res, _) => {
    const { email, password } = req.body;
    if (!email) {
        throw new ApiError(400, "Email required!");
    }
    const user = await User.findOne({ $or: [{ email }] })

    if (!user) {
        return res.status(404).json({
            message: "User Does not exsist",
        });
    }

    const isPasswordValid = await user.isPasswordCorrect(password);
    if (!isPasswordValid) {
        return res.status(401).json({
            message: "Incorrect password",
        });
    }

    const loggedInUser = await User.findById(user._id);

    setCookies(res,loggedInUser,"Login Success!!")
});

const logoutUser = asyncHandler(async (req, res, _) => {
    const id = req.user._id;

    await User.findByIdAndUpdate(
        id,
        {
            $set: { refreshToken: null },
            $set: { tokenVersion: Date.now() }
        },
        { new: true }
    );

    const options = {
        httpOnly: true,
        secure: true,
        path: "/",
        sameSite: "none"
    };

    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(
            new ApiResponse(200, {
                message: "Logout Successfull!!!",
            })
        );
});

const updateUser = asyncHandler(async (req, res, _) => {
    try {
        const data = req.body;
        const user = req.user;

        let avatarLocalPath;
        if (
            req.files &&
            Array.isArray(req.files.avatar) &&
            req.files.avatar.length > 0
        ) {
            avatarLocalPath = req.files.avatar[0].path;
        }
        let avatar = await uploadOnCloudinary(avatarLocalPath);

        const updatedFields = {
            displayName: data.displayName || user.displayName,
            avatarUrl: avatar?.url || user.avatarUrl,
        };

        if (data.password) {
            updatedFields.password = data.password;
        }

        Object.assign(user, updatedFields);
        await user.save();
        const updateduser = await User.findById(user._id);

        if (updateduser) {
            res.json(new ApiResponse(200, "User updated successfully!!"));
        }
    } catch (error) {
        res.json(
            new ApiResponse(500, "Error while update User", {
                userUpdateError: error.message,
            })
        );
    }
});

const accessTokenRefresh = asyncHandler(async (req, res, _) => {
    try {
        const clientRefreshToken =
            req.cookies.refreshToken || req.body.refreshToken;
        if (!clientRefreshToken) {
            res.status(401).json(new ApiError(401, "Unauthorized request"));
        }

        const decodedtoken = jwt.verify(
            clientRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        );

        const user = await User.findById(decodedtoken._id);

        if (!user) {
            return res
                .status(401)
                .json(new ApiResponse(401, "Invalid refresh token!!"));
        }

        if (clientRefreshToken !== user.refreshToken) {
            return res
                .status(401)
                .json(new ApiResponse(401, "RefreshToken is expired or used"));
        }

        const options = {
            httponly: true,
            secure: true,
        };

        const { accessToken, refreshToken } = await generateAccesandRefreshTokens(
            user._id
        );

        res
            .status(200)
            .cookie("accessToken", accessToken, options)
            .cookie("refreshToken", refreshToken, options)
            .json(
                new ApiResponse(200, "Accesstoken Refreshed Successfully")
            );
    } catch (error) {
        res
            .status(500)
            .json(
                new ApiError(500, "Error while Refresh Token", { error: error.message })
            );
    }
});

const getCurrentUser = asyncHandler(async (req, res, _) => {
    return res
        .status(200)
        .json(new ApiResponse(200, req.user));
});

const getAllUsers = asyncHandler(async (req, res, _) => {
    const data = req.body;
    let users;
    if (data.userName && data.userName.trim() !== "") {
        users = await User.find({
            userName: { $regex: data.userName, $options: "i" },
        });

        if (users.length === 0) {
            return res.status(404).json(new ApiResponse(404, "No User found!!"));
        } else {
            return res
                .status(200)
                .json(new ApiResponse(200, "Users fetched successfully", users));
        }
    }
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