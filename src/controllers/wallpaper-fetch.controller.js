import { asyncHandler } from "../utils/async-handler.js";
import { Wallpaper } from "../models/wallpaper.model.js";
import { Category } from "../models/category.model.js";
import { ApiError } from "../utils/api-error.js";
import { ApiResponse } from "../utils/api-response.js";

const wallpaperFetch = asyncHandler(async (req, res, _) => {

  let wallpapers;

  const { category } = req.query;

  if (category) {
    const categorydata = await Category.findOne({ name: category });
    wallpapers = await Wallpaper.find({ categoryID: categorydata });
  }
  else {
    wallpapers = await Wallpaper.find({}).sort({ _id: -1 });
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

export { wallpaperFetch };
