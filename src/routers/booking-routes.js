import express from "express";
import booking_controller from "../controller/booking-controller.js";
import expressValidator from "../middleware/express-validator.js";
import update_booking_validator from "../lib/validator-schema/booking/update-booking-validator.js";

const router = express();

router.post("/", booking_controller.requestBooking);
router.get("/", booking_controller.getUserBookings);
router.get("/all-users", booking_controller.getBookings);
router.patch(
  "/:_id",
  expressValidator(update_booking_validator),
  booking_controller.updateBooking,
);

export default router;
