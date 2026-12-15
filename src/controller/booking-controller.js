import logger from "../config/logger.js";
import bookingService from "../services/booking-service.js";

const booking_controller = {
  requestBooking: async (req, res, next) => {
    try {
      const { id } = req.user;
      const booking_info = req.body;
      booking_info.user_id = id;

      await bookingService.createRequestBooking(booking_info);

      logger.info("New booking created successfully");

      res.status(201).send({
        success: true,
        message: "booking created successfully",
        data: null,
      });
    } catch (error) {
      next(error);
    }
  },
  getUserBookings: async (req, res, next) => {
    try {
      const { id } = req.user;
      const bookings = await bookingService.getBookingsByUserId(id);

      res.status(200).send({
        success: true,
        message: "Bookings fetched successfully",
        data: bookings,
      });
    } catch (error) {
      next(error);
    }
  },

  getBookings: async (req, res, next) => {
    try {
      const bookings = await bookingService.getAllBookings();

      res.status(200).send({
        success: true,
        message: "Bookings fetched successfully",
        data: bookings,
      });
    } catch (error) {
      next(error);
    }
  },

  updateBooking: async (req, res, next) => {
    try {
      const { _id } = req.params;
      const body = req.body;
      await bookingService.updateBooking(_id, body);

      res.status(200).send({
        success: true,
        message: "Booking updated successfully",
        data: null,
      });
    } catch (error) {
      next(error);
    }
  },
};

export default booking_controller;
