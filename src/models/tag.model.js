import mongoose from "mongoose";

const TagSchema = new mongoose.Schema(
    {
        "name": {
            type: String,
            required: true,
            unique: true,
            index: true,
        }
    }
);

export const Tag = mongoose.model("Tag", TagSchema);
