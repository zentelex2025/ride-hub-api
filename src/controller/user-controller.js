import logger from "../config/logger.js";
import userService from "../services/user-service.js";
import generateToken from "../lib/token.js";

const user_controller = {
  createUser: async (req, res, next) => {
    try {
      const data = req.body;
      logger.info(`create user : requested data `);
      await userService.create(data);

      logger.info(`new user is created `);
      res
        .status(201)
        .json({ success: true, message: "User created successfully" });
    } catch (error) {
      logger.error(`catch user_controller ${error}`);
      next(error);
    }
  },
  getUsersWithDocuments: async (req, res, next) => {
    try {
      const users = await userService.getUsersWithDocuments();

      res.status(200).json({
        success: true,
        message: "Users with documents fetched successfully",
        data: users,
      });
    } catch (error) {
      next(error);
    }
  },
  loginUser: async (req, res, next) => {
    try {
      const user_data = req.body;
      const user_info = await userService.login(user_data);

      const access_token = generateToken.accessToken(user_info);
      const refresh_token = generateToken.refreshToken(user_info);

      await userService.saveRefreshToken(user_info, refresh_token);

      logger.info("user is logged in");
      res
        .cookie("refresh-token", refresh_token, {
          httpOnly: process.env.NODE_ENV === "production" ? true : false,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          // 1000 millisecond , then 60 second , then 60 minute , then 24 hours , then 7 days
          maxAge: 1000 * 60 * 60 * 24 * 7,
        })
        .cookie("access-token", access_token, {
          httpOnly: process.env.NODE_ENV === "production" ? true : false,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          // 1000 millisecond , then 60 second , then 60 minute , then 24 hours , then 7 days
          maxAge: 1000 * 60 * 60 * 24 * 7,
        })
        .status(200)
        .json({ success: true, message: "User logged-in successfully" });
    } catch (error) {
      next(error);
    }
  },

  logoutUser: async (req, res, next) => {
    try {
      const { id } = req.user;
      await userService.logout(id);

      const cookie_options = {
        httpOnly: process.env.NODE_ENV === "production",
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
      };

      res
        .clearCookie("refresh-token", cookie_options)
        .clearCookie("access-token", cookie_options)
        .status(200)
        .json({ success: true, message: "User is logged-out successfully" });
    } catch (error) {
      next(error);
    }
  },

  userEmailVerification: async (req, res, next) => {
    try {
      const { email } = req.body;

      const is_user_verified = await userService.verifyEmail(email);
      logger.info("user is verified");

      res
        .cookie("verify-email", is_user_verified, {
          httpOnly: process.env.NODE_ENV === "production" ? true : false,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          // 1000 millisecond , then 60 second , then 60 minute , then 24 hours , then 1 days
          maxAge: 1000 * 60 * 60 * 24 * 1,
        })
        .status(200)
        .json({
          success: true,
          message: "your email is verified",
        });
    } catch (error) {
      next(error);
    }
  },

  userSendOtp: async (req, res, next) => {
    try {
      const { id, email, is_otp_expire } = req.user;

      console.log("user-controller userSendOtp", req.user);

      if (is_otp_expire === "false") {
        logger.warn("the otp is not expired yet.");
        return res.status(200).json({
          success: true,
          message: "An OTP has already been sent. Please check your email.",
        });
      }
      await userService.sendOtp(id, email);

      res
        .cookie("is-otp-expire", false, {
          httpOnly: process.env.NODE_ENV === "production" ? true : false,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          // 1000 millisecond , then 60 second , then 60 minute , then 24 hours , then 1 days
          maxAge: 1000 * 60 * 60 * 24 * 1,
        })
        .cookie("is-new-otp", true, {
          httpOnly: process.env.NODE_ENV === "production" ? true : false,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          // 1000 millisecond , then 60 second , then 60 minute , then 24 hours , then 1 days
          maxAge: 1000 * 60 * 60 * 24 * 1,
        })
        .status(200)
        .json({
          success: true,
          message: "OTP sent your email address",
          data: null,
        });
    } catch (error) {
      next(error);
    }
  },

  userVerifyOtp: async (req, res, next) => {
    try {
      const { email_otp } = req.body;
      const { id } = req.user;
      const otp_status = await userService.verifyEmailOtp(id, email_otp);

      // we change the cookie expiration (is-otp-expire) status , for re-sending the otp
      if (otp_status === "expired") {
        return res
          .cookie("is-otp-expire", true, {
            httpOnly: process.env.NODE_ENV === "production" ? true : false,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            // 1000 millisecond , then 60 second , then 60 minute , then 24 hours , then 7 days
            maxAge: 1000 * 60 * 60 * 24 * 7,
          })
          .status(200)
          .json({
            success: false,
            message: "Otp is expired",
            data: null,
          });
      }

      logger.info("user-controller userVerifyOtp Otp is successfully verified");
      res
        .clearCookie("is-new-otp")
        .clearCookie("is-otp-expire")
        .clearCookie("verify-email")
        .cookie("otp-verified", true, {
          httpOnly: process.env.NODE_ENV === "production" ? true : false,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          // 1000 millisecond , then 60 second , then 60 minute , then 24 hours , then 7 days
          maxAge: 1000 * 60 * 60 * 24 * 7,
        })
        .status(200)
        .json({
          success: true,
          message: "Otp verified successfully",
          data: null,
        });
    } catch (error) {
      next(error);
    }
  },

  forgotPassword: async (req, res, next) => {
    try {
      const { id } = req.user;
      const { password } = req.body;

      logger.info(`id: ${id} , password ${password}`);

      await userService.forgettingPassword(id, password);

      logger.info("user successfully forgot password");
      res.clearCookie("otp-verified").status(200).json({
        success: true,
        message: "password updated successfully",
        data: null,
      });
    } catch (error) {
      next(error);
    }
  },

  deleteUser: async (req, res, next) => {
    try {
    } catch (error) {}
  },

  getAllUsersDetails: async (req, res, next) => {
    try {
      const user_details = await userService.userDetails();

      res.status(200).json({
        success: true,
        message: "user details fetched successfully",
        data: user_details,
      });
    } catch (error) {
      next(error);
    }
  },

  getUserDetails: async (req, res, next) => {
    try {
      const { id } = req.user;
      const data = await userService.getUserById(id);

      res.status(200).json({
        success: true,
        message: "user details fetched successfully",
        data: data,
      });
    } catch (error) {
      next(error);
    }
  },
};

export default user_controller;
