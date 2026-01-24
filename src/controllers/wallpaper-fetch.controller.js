import { prisma } from "../database/index.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ApiResponse } from "../utils/api-response.js";

const wallpaperFetch = asyncHandler(async (req, res, _) => {
  const { category, q } = req.query;
  const page = parseInt(req.query.page) || 1;
  const limit = 10;
  const skip = (page - 1) * limit;

  let whereClause = {};

  if (q) {
    whereClause = {
      OR: [
        { name: { contains: q, mode: 'insensitive' } },
        { category: { name: { contains: q, mode: 'insensitive' } } },
        { tags: { some: { name: { contains: q, mode: 'insensitive' } } } }
      ]
    };
  } else if (category) {
    whereClause = {
      category: {
        name: category
      }
    };
  }

  const [totalDocs, wallpapers] = await Promise.all([
    prisma.wallpaper.count({ where: whereClause }),
    prisma.wallpaper.findMany({
      where: whereClause,
      skip: skip,
      take: limit,
      orderBy: { id: 'desc' },
      include: {
        category: true,
        tags: true
      }
    })
  ]);

  if (wallpapers) {
    res.status(200).json(
      new ApiResponse(200, {
        wallpapers: wallpapers.map((w) => ({
          id: w.id,
          name: w.name,
          imgLink: w.imgLink,
          tags: w.tags.map(tag => tag.name),
          category: w.category?.name || null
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
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' }
  });

  if (categories.length > 0) {
    res.status(200).json(
      new ApiResponse(200, {
        categories: categories.map((c) => c.name),
      })
    );
  } else {
    res.status(404).json(new ApiResponse(404, null, "Categories not found"));
  }
});

export { wallpaperFetch, categoryData };