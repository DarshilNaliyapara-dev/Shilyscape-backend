import { asyncHandler } from "../utils/async-handler.js";
import { Wallpaper } from "../models/wallpaper.model.js";
import { Category } from "../models/category.model.js";
import { ApiResponse } from "../utils/api-response.js";

const wallpaperUpload = asyncHandler(async (req, res, _) => {
    const { category, url } = req.body;

    if (!category || !url) {
        return res.status(400).json(
            new ApiResponse(400, { message: "Category and URL are required" })
        );
    }

    // 2. Find Category
    const categoryData = await Category.findOne({ name: category });

    if (!categoryData) {
        return res.status(404).json(
            new ApiResponse(404, { message: "Category not found" })
        );
    }

    // 3. Create Wallpaper
    const newWallpaper = await Wallpaper.create({
        imgLink: url,
        categoryID: categoryData._id,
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