import { prisma } from "../database/index.js";
import { asyncHandler } from "../utils/async-handler.js";

/**
 * @desc    Like a wallpaper
 * @route   POST /api/likes/like
 * @access  Private
 */
const likeWallpaper = asyncHandler(async (req, res, next) => {
    const { wallpaperId } = req.params;
    const { userId } = req.query;

    if (!userId || !wallpaperId) {
        return res.status(400).json({ success: false, message: "Missing userId or wallpaperId" });
    }

    const existingLike = await prisma.like.findUnique({
        where: {
            userId_wallpaperId: {
                userId,
                wallpaperId,
            },
        },
    });

    if (existingLike) {
        await prisma.like.delete({
            where: {
                userId_wallpaperId: {
                    userId,
                    wallpaperId,
                },
            },
        });

        return res.status(200).json({
            success: true,
            message: "Wallpaper unliked",
            isLiked: false,
        });

    } else {
        const newLike = await prisma.like.create({
            data: {
                userId,
                wallpaperId,
            },
        });

        return res.status(201).json({
            success: true,
            message: "Wallpaper liked",
            data: newLike,
            isLiked: true,
        });
    }
});

/**
 * @desc    Get total like count for a wallpaper
 * @route   GET /api/likes/:wallpaperId/count
 * @access  Public
 */
const getLikeCount = asyncHandler(async (req, res, next) => {
    const { wallpaperId } = req.params;

    if (!wallpaperId) {
        return res.status(400).json({ success: false, message: "Missing wallpaperId parameter" });
    }

    const count = await prisma.like.count({
        where: {
            wallpaperId: wallpaperId,
        },
    });

    res.status(200).json({
        success: true,
        data: {
            wallpaperId,
            count,
        },
    });
});

export { likeWallpaper, getLikeCount };