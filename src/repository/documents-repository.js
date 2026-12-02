import DocumentsModel from "../model/documents-model.js";

class DocumentsRepository {
  async create(documents_info) {
    return await DocumentsModel.create({ ...documents_info });
  }

  async findById(id) {
    return await DocumentsModel.findById(id);
  }

  async findByUserId(id, session) {
    return await DocumentsModel.findOne({ user_id: id }).session(session);
  }

  async findUsersWithDocuments() {
    return await DocumentsModel.find({
      is_deleted: false,
    }).populate({
      path: "user_id",
      match: { is_deleted: false },
    });
  }

  async updateById(documentId, user_documents) {
    console.log(documentId, user_documents);
    return await DocumentsModel.findOneAndUpdate(
      { _id: documentId, is_deleted: false },
      { $set: { ...user_documents } },
      { new: true, runValidators: true },
    );
  }
}

export default new DocumentsRepository();
