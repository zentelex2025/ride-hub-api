import express from "express";
import returned_controller from "../controller/returned-controller.js";

const router = express();

router.post("/", returned_controller.returned_vehicle);
router.get("/individual-bookings", returned_controller.get_returned_data_by_id);
export default router;
