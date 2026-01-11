import { asyncHandler } from "../utils/async-handler.js";
import { Wallpaper } from "../models/wallpaper.model.js";
import { Category } from "../models/category.model.js";
import { ApiResponse } from "../utils/api-response.js";

const wallpaperFetch = asyncHandler(async (req, res, _) => {
  let wallpapers;
  const { category } = req.query;

  if (category) {
    const categorydata = await Category.findOne({ name: category });
    if (categorydata) {
      wallpapers = await Wallpaper.find({ categoryID: categorydata });
    }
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
  else {
    res
      .status(404)
      .json(
        new ApiResponse(404)
      );
  }
});

const categoryData = asyncHandler(async (req, res, _) => {

  const categorydata = await Category.find({});
  if (categorydata) {
    res
      .status(200)
      .json(
        new ApiResponse(200, {
          categories: categorydata.map((c) => c.name),
        })
      );
  }
  else {
    res
      .status(404)
      .json(
        new ApiResponse(404)
      );
  }
});

export { wallpaperFetch, categoryData };
