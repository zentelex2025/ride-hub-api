import { body, checkExact } from "express-validator";

const update_booking_validator = [
  checkExact(
    [
      body("booking_status")
        .isIn(["pending", "confirm", "active", "completed", "cancelled"])
        .withMessage("Booking status is invalid"),
      body("vehicle_id")
        .trim()
        .notEmpty()
        .withMessage("Vehicle ID is required")
        .bail()
        .isMongoId()
        .withMessage("Vehicle ID must be a valid MongoDB ID"),
    ],
    { locations: ["body"] },
  ),
];

export default update_booking_validator;
