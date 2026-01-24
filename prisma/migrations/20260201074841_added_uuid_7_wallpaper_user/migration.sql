/*
  Warnings:

  - The primary key for the `Wallpaper` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `_TagToWallpaper` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- DropForeignKey
ALTER TABLE "_TagToWallpaper" DROP CONSTRAINT "_TagToWallpaper_B_fkey";

-- AlterTable
ALTER TABLE "Wallpaper" DROP CONSTRAINT "Wallpaper_pkey",
ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "id" SET DATA TYPE TEXT,
ADD CONSTRAINT "Wallpaper_pkey" PRIMARY KEY ("id");
DROP SEQUENCE "Wallpaper_id_seq";

-- AlterTable
ALTER TABLE "_TagToWallpaper" DROP CONSTRAINT "_TagToWallpaper_AB_pkey",
ALTER COLUMN "B" SET DATA TYPE TEXT,
ADD CONSTRAINT "_TagToWallpaper_AB_pkey" PRIMARY KEY ("A", "B");

-- AddForeignKey
ALTER TABLE "_TagToWallpaper" ADD CONSTRAINT "_TagToWallpaper_B_fkey" FOREIGN KEY ("B") REFERENCES "Wallpaper"("id") ON DELETE CASCADE ON UPDATE CASCADE;
