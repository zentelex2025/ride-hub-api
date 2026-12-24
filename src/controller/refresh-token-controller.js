import logger from "../config/logger.js";
import generateToken from "../lib/token.js";
import AppError from "../utils/error-class.js";
import jwt from "jsonwebtoken";

const refresh_token_controller = {
  refreshToken: (req, res, next) => {
    try {
      const refresh_token = req.cookies["refresh-token"];
      logger.info(
        "read refresh-token-controller refreshToken refresh_token:",
        refresh_token,
      );

      if (!refresh_token) {
        return next(new AppError("Refresh token not found", 401));
      }

      const staffUser = jwt.verify(
        refresh_token,
        process.env.JWT_REFRESH_SECRET,
      );

      const token = generateToken.accessToken(staffUser);
      logger.info("read refresh-token-controller token:", token);

      res
        .cookie("access-token", token, {
          httpOnly: process.env.NODE_ENV === "production" ? true : false,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          // 1000 millisecond , then 60 second , then 60 minute , then 24 hours , then 7 days
          maxAge: 1000 * 60 * 60 * 24 * 7,
        })
        .status(200)
        .json({ success: true, message: "access-token updated successfully" });
    } catch (error) {
      return next(new AppError("Server failed", 500));
    }
  },
};

export default refresh_token_controller;
