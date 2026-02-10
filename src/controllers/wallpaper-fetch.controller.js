import { prisma } from "../database/index.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ApiResponse } from "../utils/api-response.js";

const wallpaperFetch = asyncHandler(async (req, res, _) => {
  const { category, q, cursor, userId } = req.query;
  const limit = parseInt(req.query.limit) || 10;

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

  const includeOptions = {
    category: true,
    tags: true,
    _count: {
      select: { likes: true }
    }
  };

  if (userId) {
    includeOptions.likes = {
      where: { userId: userId },
      take: 1
    };
  }

  const wallpapers = await prisma.wallpaper.findMany({
    take: limit,
    skip: cursor ? 1 : 0,
    cursor: cursor ? { id: cursor } : undefined,
    where: whereClause,
    orderBy: { id: 'desc' },
    include: includeOptions
  });

  const nextCursor = wallpapers.length === limit
    ? wallpapers[wallpapers.length - 1].id
    : null;

  if (wallpapers.length > 0) {
    res.status(200).json(
      new ApiResponse(200, {
        wallpapers: wallpapers.map((w) => ({
          id: w.id,
          name: w.name,
          imgLink: w.imgLink,
          tags: w.tags.map(tag => tag.name),
          category: w.category?.name || null,
          likes: {
            isLiked: userId ? (w.likes && w.likes.length > 0) : false,
            count: w._count.likes
          }
        })),
        pagination: {
          nextCursor,
          hasMore: nextCursor !== null
        }
      })
    );
  } else {
    res.status(200).json(new ApiResponse(200, { wallpapers: [], pagination: { nextCursor: null, hasMore: false } }));
  }
});

const getCategoryData = asyncHandler(async (req, res, _) => {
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

export { wallpaperFetch, getCategoryData };