import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const UserSchema = new mongoose.Schema(
  {
    userName: {
      type: String,
      required: true,
      min: [3, "Enter longer UserName min is 3 ,got {VALUE}"],
      max: [12],
      unique: true,
      index: true,
      trim: true,
      lowercase: true,
    },

    displayName: {
      type: String,
      required: true,
      min: [3, "Enter longer UserName min is 3 ,got {VALUE}"],
      max: [20],
      trim: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      min: [6, "Password length too short min 6 ,got {VALUE}"],
      max: [12],
    },
    role: {
      type: String,
      enum: ['user', 'moderator', 'admin'],
      default: 'user'
    },
    avatarUrl: {
      type: String,
    },
    refreshToken: {
      type: String,
    },
    tokenVersion: {
      type: Number,
      default: () => Date.now()
    }
  },
  { timestamps: true }
);
UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  this.password = await bcrypt.hash(this.password, 10);
  next();
});

UserSchema.methods.isPasswordCorrect = async function (password) {
  return await bcrypt.compare(password, this.password);
};

UserSchema.methods.generateAccessToken = async function () {
  return jwt.sign(
    {
      _id: this._id,
      email: this.email,
      username: this.userName,
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRY,
    }
  );
};

UserSchema.methods.generateRefreshToken = async function () {
  return jwt.sign(
    {
      _id: this._id,
    },
    process.env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRY,
    }
  );
};

UserSchema.methods.toJSON = function () {
  const user = this.toObject();

  delete user.password;
  delete user.refreshToken;
  delete user.tokenVersion;

  return user;
}

export const User = mongoose.model("User", UserSchema);