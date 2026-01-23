import mongoose from "mongoose";

const WallpaperSchema = new mongoose.Schema(
    {
        "name": {
            type: String,
            required: true,
            unique: true,
            index: true,
        },
        "imgLink": {
            type: String,
            required: true,
            unique: true,
            index: true,
        },
        "categoryID": {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
        },
        "tagsID": [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Tag",
        }]
    },
    { timestamps: true }
);

export const Wallpaper = mongoose.model("Wallpaper", WallpaperSchema);
