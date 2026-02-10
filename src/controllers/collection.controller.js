import { asyncHandler } from "../utils/async-handler.js";
import { prisma } from "../database/index.js";
import { ApiResponse } from "../utils/api-response.js";

const createCollection = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const { name } = req.body;

    if (!name || name.trim().length === 0) {
        return res.status(400).json(
            new ApiResponse(400, null, "Collection name is required")
        );
    }

    const sanitizedName = name.trim();

    const existingCollection = await prisma.collection.findFirst({
        where: {
            userId: userId,
            name: sanitizedName
        }
    });

    if (existingCollection) {
        return res.status(409).json(
            new ApiResponse(409, null, "A collection with this name already exists")
        );
    }

    const collection = await prisma.collection.create({
        data: {
            name: sanitizedName,
            userId: userId
        }
    });

    return res.status(201).json(
        new ApiResponse(201, collection, "Collection created successfully")
    );
});

const updateCollection = asyncHandler(async (req, res) => {
    const { userId, collectionId } = req.params;
    const { name } = req.body;

    if (!name || name.trim().length === 0) {
        return res.status(400).json(
            new ApiResponse(400, null, "New collection name is required")
        );
    }

    const sanitizedName = name.trim();
    const idAsInt = parseInt(collectionId, 10);

    if (isNaN(idAsInt)) {
        return res.status(400).json(
            new ApiResponse(400, null, "Invalid Collection ID")
        );
    }

    const result = await prisma.collection.updateMany({
        where: {
            id: idAsInt,
            userId: userId
        },
        data: {
            name: sanitizedName
        }
    });

    if (result.count === 0) {
        return res.status(404).json(
            new ApiResponse(404, null, "Collection not found or unauthorized")
        );
    }

    const updatedCollection = await prisma.collection.findUnique({
        where: { id: idAsInt }
    });

    return res.status(200).json(
        new ApiResponse(200, updatedCollection, "Collection updated successfully")
    );
});

const deleteCollection = asyncHandler(async (req, res) => {
    const { userId, collectionId } = req.params;



    if (!collectionId) {
        return res.status(400).json(
            new ApiResponse(400, null, "Collection ID is required")
        );
    
    }

    const idAsInt = parseInt(collectionId, 10);

    if (isNaN(idAsInt)) {
        return res.status(400).json(
            new ApiResponse(400, null, "Invalid Collection ID")
        );
    }
    const result = await prisma.collection.deleteMany({
        where: {
            userId: userId,
            id: idAsInt
        }
    });

    if (result.count === 0) {
        return res.status(404).json(
            new ApiResponse(404, null, "Collection not found or unauthorized")
        );
    }

    return res.status(200).json(
        new ApiResponse(200, {}, "Collection deleted successfully")
    );
});

const addWallpaper = asyncHandler(async (req, res) => {
    const { userId, collectionId } = req.params;
    const { wallpaperId } = req.body;

    if (!wallpaperId) {
        return res.status(400).json(
            new ApiResponse(400, null, "Wallpaper ID is required")
        );
    }

    const idAsInt = parseInt(collectionId, 10);
    if (isNaN(idAsInt)) {
        return res.status(400).json(
            new ApiResponse(400, null, "Invalid Collection ID")
        );
    }

    // 1. Verify Collection Ownership
    const collection = await prisma.collection.findFirst({
        where: {
            id: idAsInt,
            userId: userId
        }
    });

    if (!collection) {
        return res.status(404).json(
            new ApiResponse(404, null, "Collection not found or unauthorized")
        );
    }
    
    try {
        const updatedCollection = await prisma.collection.update({
            where: { id: idAsInt },
            data: {
                wallpapers: {
                    connect: { id: wallpaperId }
                }
            },
            include: {
                wallpapers: true
            }
        });

        return res.status(200).json(
            new ApiResponse(200, updatedCollection, "Wallpaper added to collection successfully")
        );

    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json(
                new ApiResponse(404, null, "Wallpaper not found")
            );
        }
        throw error;
    }
});

const removeWallpaper = asyncHandler(async (req, res) => {
    const { userId, collectionId, wallpaperId } = req.params;

    if (!wallpaperId) {
        return res.status(400).json(
            new ApiResponse(400, null, "Wallpaper ID is required")
        );
    }

    const idAsInt = parseInt(collectionId, 10);
    if (isNaN(idAsInt)) {
        return res.status(400).json(
            new ApiResponse(400, null, "Invalid Collection ID")
        );
    }

    const collection = await prisma.collection.findFirst({
        where: {
            id: idAsInt,
            userId: userId
        }
    });

    if (!collection) {
        return res.status(404).json(
            new ApiResponse(404, null, "Collection not found or unauthorized")
        );
    }

    const updatedCollection = await prisma.collection.update({
        where: { id: idAsInt },
        data: {
            wallpapers: {
                disconnect: { id: wallpaperId }
            }
        },
        include: {
            wallpapers: true
        }
    });

    return res.status(200).json(
        new ApiResponse(200, updatedCollection, "Wallpaper removed from collection successfully")
    );
});

const getCollections = asyncHandler(async (req, res) => {
    const { userId } = req.params;

    const collections = await prisma.collection.findMany({
        where: { userId: userId },
        // Optional: Include count of wallpapers to show on the UI card
        include: {
            _count: {
                select: { wallpapers: true }
            }
        }
    });

    if (collections.length > 0) {
        return res.status(200).json(
            new ApiResponse(200, collections, "User's collections fetched successfully")
        );
    } else {
        // Return empty array with 200 OK (standard for empty lists)
        return res.status(200).json(
            new ApiResponse(200, [], "No collections found for this user")
        );
    }
});

const getCollectionWallpapers = asyncHandler(async (req, res) => {
    const { userId, collectionId } = req.params;
    const { cursor, limit = 10 } = req.query;

    const idAsInt = parseInt(collectionId, 10);
    if (isNaN(idAsInt)) {
        return res.status(400).json(
            new ApiResponse(400, null, "Invalid Collection ID")
        );
    }

    const limitInt = parseInt(limit);

    const collection = await prisma.collection.findUnique({
        where: { 
            id: idAsInt 
        }
    });

    // 2. If no record is returned, it genuinely doesn't exist -> 404
    if (!collection) {
        return res.status(404).json(
            new ApiResponse(404, null, "Collection not found")
        );
    }

    if (collection.userId !== userId) {
        return res.status(403).json(
            new ApiResponse(403, null, "You are not authorized to access this collection")
        );
    }

    const wallpapers = await prisma.wallpaper.findMany({
        take: limitInt + 1,
        cursor: cursor ? { id: cursor } : undefined,
        where: {
            collection: {
                some: { id: idAsInt }
            }
        },
        include: {
            tags: true,
            category: true,
            _count: {
                select: { likes: true }
            },
            likes: {
                where: { userId: userId }
            }
        },
        orderBy: {
            createdAt: 'desc'
        }
    });

    let nextCursor = null;
    if (wallpapers.length > limitInt) {
        const nextItem = wallpapers.pop();
        nextCursor = nextItem.id;
    }

    return res.status(200).json(
        new ApiResponse(200, {
            wallpapers: wallpapers.map((w) => ({
                id: w.id,
                name: w.name,
                imgLink: w.imgLink,
                tags: w.tags.map(tag => tag.name),
                category: w.category?.name || null,
                likes: {
                    isLiked: w.likes.length > 0,
                    count: w._count.likes
                }
            })),
            pagination: {
                nextCursor,
                hasMore: nextCursor !== null
            }
        }, "Collection wallpapers fetched successfully")
    );
});

export {
    createCollection,
    updateCollection,
    deleteCollection,
    addWallpaper,
    removeWallpaper,
    getCollectionWallpapers,
    getCollections
};