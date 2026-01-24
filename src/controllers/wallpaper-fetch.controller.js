import { asyncHandler } from "../utils/async-handler.js";
import { Wallpaper } from "../models/wallpaper.model.js";
import { Category } from "../models/category.model.js";
import { Tag } from "../models/tag.model.js";
import { ApiResponse } from "../utils/api-response.js";

const wallpaperFetch = asyncHandler(async (req, res, _) => {
  const { category, q } = req.query;
  const page = parseInt(req.query.page) || 1;
  const limit = 10;
  const skip = (page - 1) * limit;

  let query = {};

  if (q) {
    const searchRegex = new RegExp(q, "i");
    const matchingCategories = await Category.find({ name: searchRegex }).select("_id");    
    const matchingTags = await Tag.find({ name: searchRegex }).select("_id");

    query = {
      $or: [
        { categoryID: { $in: matchingCategories } },
        { tagsID: { $in: matchingTags } }
      ]
    };

  } 
  else if (category) {
    const categoryData = await Category.findOne({ name: category });
    if (categoryData) {
      query = { categoryID: categoryData._id };
    } else {
      return res.status(200).json(
        new ApiResponse(200, {
          wallpapers: [],
          pagination: { currentPage: page, totalPages: 0, totalDocs: 0 }
        })
      );
    }
  }

  const totalDocs = await Wallpaper.countDocuments(query);
  
  const wallpapers = await Wallpaper.find(query)
    .sort({ _id: -1 })
    .skip(skip)
    .limit(limit)
    .populate("tagsID", "name")
    .populate("categoryID", "name");

  if (wallpapers) {
    res.status(200).json(
      new ApiResponse(200, {
        wallpapers: wallpapers.map((w) => ({
          id: w._id,
          name: w.name,
          imgLink: w.imgLink,
          tags: (Array.isArray(w.tagsID)) 
            ? w.tagsID.map(tag => tag.name || null).filter(name => name !== null) 
            : [],
          category: w.categoryID?.name
        })),
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalDocs / limit),
          totalDocs
        }
      })
    );
  } else {
    res.status(404).json(new ApiResponse(404, { message: "No wallpapers found" }));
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