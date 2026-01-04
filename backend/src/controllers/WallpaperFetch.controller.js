import { asyncHandler } from "../utils/asyncHandler.js";
import { Wallpaper } from "../models/Wallpaper.model.js";
import { Category } from "../models/Category.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const WallpaperFetch = asyncHandler(async (req, res, _) => {

  let wallpapers;

  const { category } = req.query;

  if (category) {
    const categorydata = await Category.find({ name: category });
    wallpapers = await Wallpaper.find({ categoryID: categorydata });
  }
  else {
    wallpapers = await Wallpaper.find({});
  }

  if (wallpapers) {
    res
      .status(200)
      .json(
        new ApiResponse(200, {
          wallpapers: wallpapers.map((w) => w.imgLink),
        })
      );
  }
});

export { WallpaperFetch };
