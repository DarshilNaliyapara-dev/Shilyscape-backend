import { asyncHandler } from "../utils/async-handler.js";
import { Wallpaper } from "../models/wallpaper.model.js";
import { Category } from "../models/category.model.js";
import { ApiResponse } from "../utils/api-response.js";
import { Tag } from "../models/tag.model.js";
import { uploadOnCloudinary } from "../utils/file-upload.js";

const wallpaperUpload = asyncHandler(async (req, res, _) => {
    const { name, category, file, tags } = req.body;

    if (!category || !file || !name) {
        return res.status(400).json(
            new ApiResponse(400, undefined, "Category, File, Name are required")
        );
    }

    if (!file.startsWith('data:image/')) {
        return res.status(400).json(
            new ApiResponse(400, undefined, "Invalid file format. Must be an image.")
        );
    }

    const base64Size = (file.length * 3) / 4;
    const maxSize = 10 * 1024 * 1024;

    if (base64Size > maxSize) {
        return res.status(400).json(
            new ApiResponse(400, undefined, "File too large. Maximum 10MB allowed.")
        );
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
    const mimeType = file.split(';')[0].split(':')[1];

    if (!allowedTypes.includes(mimeType)) {
        return res.status(400).json(
            new ApiResponse(400, undefined, "Invalid image type. Only JPEG, PNG, GIF allowed.")
        );
    }

    const sanitizedName = name.trim().slice(0, 100);

    const categoryData = await Category.findOne({ name: category });

    if (!categoryData) {
        return res.status(404).json(
            new ApiResponse(404, undefined, "Category not found")
        );
    }

    const cloudinaryResponse = await uploadOnCloudinary(file);

    if (!cloudinaryResponse || !cloudinaryResponse.url) {
        return res.status(500).json(
            new ApiResponse(500, undefined, "Failed to upload image to Cloudinary")
        );
    }

    let tagObjectIds = [];

    if (tags && Array.isArray(tags) && tags.length > 0) {
        const limitedTags = tags.slice(0, 10);

        tagObjectIds = await Promise.all(
            limitedTags.map(async (tagName) => {
                const cleanName = tagName.trim().toLowerCase().slice(0, 50);

                if (!/^[a-z0-9-]+$/i.test(cleanName)) {
                    return null;
                }

                const tagDoc = await Tag.findOneAndUpdate(
                    { name: cleanName },
                    { name: cleanName },
                    {
                        upsert: true,
                        new: true,
                        setDefaultsOnInsert: true
                    }
                );
                return tagDoc._id;
            })
        );

        tagObjectIds = tagObjectIds.filter(id => id !== null);
    }

    const newWallpaper = await Wallpaper.create({
        name: sanitizedName,
        imgLink: cloudinaryResponse.url,
        categoryID: categoryData._id,
        tagsID: tagObjectIds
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
            new ApiResponse(500, undefined, "Failed to upload wallpaper to database")
        );
    }
});

export { wallpaperUpload };