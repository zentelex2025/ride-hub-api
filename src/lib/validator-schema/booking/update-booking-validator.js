import { body, checkExact } from "express-validator";

const update_booking_validator = [
  checkExact(
    [
      body("booking_status")
        .optional()
        .isIn(["pending", "confirm", "active", "completed", "cancelled"])
        .withMessage("Booking status is invalid"),
      body("vehicle_id")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Vehicle ID is required")
        .bail()
        .isMongoId()
        .withMessage("Vehicle ID must be a valid MongoDB ID"),
      body("dropoff_date")
        .optional()
        .isISO8601({ strict: true })
        .withMessage("Return date must be a valid date"),
      body("dropoff_time")
        .optional()
        .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
        .withMessage("Return time must be in HH:mm format"),
      body().custom((_, { req }) => {
        const {
          booking_status,
          vehicle_id,
          dropoff_date,
          dropoff_time,
        } = req.body;
        const is_status_update =
          booking_status !== undefined &&
          vehicle_id !== undefined &&
          dropoff_date === undefined &&
          dropoff_time === undefined;
        const is_return_update =
          booking_status === undefined &&
          vehicle_id === undefined &&
          dropoff_date !== undefined &&
          dropoff_time !== undefined;

        if (!is_status_update && !is_return_update) {
          throw new Error(
            "Provide booking status and vehicle ID, or return date and time",
          );
        }

        return true;
      }),
    ],
    { locations: ["body"] },
  ),
];

export default update_booking_validator;
