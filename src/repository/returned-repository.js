import ReturnedModel from "../model/returned-model.js";

class ReturnedRepository {
  async create(returned_info, session) {
    const [returned_vehicle] = await ReturnedModel.create([returned_info], {
      session,
    });

    return returned_vehicle;
  }

  async allReturned() {
    return await ReturnedModel.find({ is_deleted: false })
      .sort({ createdAt: -1 })
      .populate({
        path: "booking_id",
        populate: [{ path: "rental_plan_id" }, { path: "vehicle_id" }],
      });
  }
}

export default new ReturnedRepository();
