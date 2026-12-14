import BookingModel from "../model/booking-model.js";

class BookingRepository {
  async create(user_info, session) {
    return await BookingModel.create([{ ...user_info }], { session });
  }

  async findBookingById(id, session) {
    return await BookingModel.findById(id).session(session);
  }

  async findBookingsByUserId(user_id) {
    return await BookingModel.find({ user_id, is_deleted: false })
      .sort({ createdAt: -1 })
      .populate({
        path: "rental_plan_id",
      })
      .populate({
        path: "vehicle_id",
      });
  }

  async allBookings() {
    return await BookingModel.find({
      is_deleted: false,
    }).populate(["rental_plan_id", "vehicle_id"]);
  }
}

export default new BookingRepository();
