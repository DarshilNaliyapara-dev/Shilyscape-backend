import { asyncHandler } from "../utils/async-handler.js";
import { Wallpaper } from "../models/wallpaper.model.js";
import { Category } from "../models/category.model.js";
import { ApiResponse } from "../utils/api-response.js";
import { Tag } from "../models/tag.model.js";

const wallpaperUpload = asyncHandler(async (req, res, _) => {
    // 1. Get tags from request body
    const { category, url, tags } = req.body;

    if (!category || !url) {
        return res.status(400).json(
            new ApiResponse(400, { message: "Category and URL are required" })
        );
    }

    // 2. Find the Main Category (e.g., "Nature", "Anime")
    // Assuming this must exist beforehand, or you can use the upsert logic here too
    const categoryData = await Category.findOne({ name: category });

    if (!categoryData) {
        return res.status(404).json(
            new ApiResponse(404, { message: "Main Category not found" })
        );
    }

    // 3. Process Tags (Check if exists -> Get ID, else Create -> Get ID)
    let tagObjectIds = [];

    if (tags && Array.isArray(tags) && tags.length > 0) {
        // We use Promise.all to process all tags in parallel
        tagObjectIds = await Promise.all(
            tags.map(async (tagName) => {
                const cleanName = tagName.trim().toLowerCase(); // Remove extra spaces

                const tagDoc = await Tag.findOneAndUpdate(
                    { name: cleanName }, // Search criteria
                    { name: cleanName }, // Data to insert if not found
                    {
                        upsert: true, // Logic: Create if not exists
                        new: true,    // Return the new/found document
                        setDefaultsOnInsert: true
                    }
                );
                return tagDoc._id;
            })
        );
    }

    // 4. Create Wallpaper with the Tag IDs
    const newWallpaper = await Wallpaper.create({
        imgLink: url,
        categoryID: categoryData._id,
        tagsID: tagObjectIds // Save the array of ObjectIds
    });

    if (newWallpaper) {
        return res.status(200).json(
            new ApiResponse(200, {
                message: "Wallpaper Uploaded successfully",
                wallpapers: [newWallpaper.imgLink],
            })
        );
    } else {
        return res.status(500).json(
            new ApiResponse(500, { message: "Failed to upload wallpaper to database" })
        );
    }
});

export { wallpaperUpload };