import { prisma } from "../database/index.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ApiResponse } from "../utils/api-response.js";
import { uploadOnCloudinary } from "../utils/file-upload.js";

const wallpaperUpload = asyncHandler(async (req, res, _) => {
    // 1. Get data from req.body (strings) and the file from req.file (buffer)
    const { name, category, tags } = req.body;
    const file = req.file; 

    // 2. Validation (Multer already checked file size/type if you used the middleware)
    if (!category || !file || !name) {
        return res.status(400).json(
            new ApiResponse(400, null, "Category, File, and Name are required")
        );
    }

    const sanitizedName = name.trim().slice(0, 100);

    const categoryData = await prisma.category.findUnique({
        where: { name: category }
    });

    if (!categoryData) {
        return res.status(404).json(
            new ApiResponse(404, null, "Category not found")
        );
    }

    const cloudinaryResponse = await uploadOnCloudinary(file.buffer);

    if (!cloudinaryResponse || !cloudinaryResponse.url) {
        return res.status(500).json(
            new ApiResponse(500, null, "Failed to upload image to Cloudinary")
        );
    }

    // 5. Process Tags
    let processedTags = [];
    
    // Parse tags because FormData sends them as a JSON string
    let parsedTags = [];
    try {
        parsedTags = typeof tags === 'string' ? JSON.parse(tags) : tags;
    } catch (e) {
        parsedTags = [];
    }

    if (parsedTags && Array.isArray(parsedTags) && parsedTags.length > 0) {
        const limitedTags = parsedTags.slice(0, 10);
        const uniqueCleanTags = new Set();

        limitedTags.forEach(tagName => {
            const cleanName = tagName.trim().toLowerCase().slice(0, 50);
            if (/^[a-z0-9-]+$/i.test(cleanName)) {
                uniqueCleanTags.add(cleanName);
            }
        });

        processedTags = Array.from(uniqueCleanTags).map(tagName => ({
            where: { name: tagName },
            create: { name: tagName }
        }));
    }

    // 6. Create Wallpaper with Relations
    const newWallpaper = await prisma.wallpaper.create({
        data: {
            name: sanitizedName,
            imgLink: cloudinaryResponse.url,
            category: {
                connect: { id: categoryData.id }
            },
            tags: {
                connectOrCreate: processedTags
            }
        },
        include: {
            tags: true,
            category: true
        }
    });

    if (newWallpaper) {
        return res.status(200).json(
            new ApiResponse(200, {
                message: "Wallpaper uploaded successfully",
                wallpapers: [newWallpaper.imgLink],
            })
        );
    } else {
        return res.status(500).json(
            new ApiResponse(500, null, "Failed to upload wallpaper to database")
        );
    }
});

export { wallpaperUpload };