import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const isPasswordCorrect = async (userPassword, inputPassword) => {
  return await bcrypt.compare(inputPassword, userPassword);
};

export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user.id, 
      email: user.email,
      username: user.userName,
      tokenVersion: user.tokenVersion
    },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRY }
  );
};

export const generateRefreshToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      tokenVersion: user.tokenVersion
    },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRY }
  );
};

export const sanitizeUser = (user) => {
  const { password, tokenVersion, ...userWithoutSensitiveInfo } = user;
  return userWithoutSensitiveInfo;
};