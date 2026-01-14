import mongoose from "mongoose";

const WallpaperSchema = new mongoose.Schema(
    {
        "imgLink": {
            type: String,
            required: true,
            unique: true,
            index: true,
        },
        "categoryID": {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
        }
    },
    { timestamps: true }
);

export const Wallpaper = mongoose.model("Wallpaper", WallpaperSchema);
