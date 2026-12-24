import DocumentsModel from "../model/documents-model.js";

class DocumentsRepository {
  async create(documents_info) {
    return await DocumentsModel.create({ ...documents_info });
  }

  async findById(_id) {
    return await DocumentsModel.findById(_id);
  }

  async findDocumentByUserId(user_id, session) {
    const query = DocumentsModel.findOne({ user_id, is_deleted: false });

    if (session) {
      query.session(session);
    }

    return await query;
  }

  async findByUserId(user_id, session) {
    return await this.findDocumentByUserId(user_id, session);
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

  async updateUserDocuments(user_id, user_documents) {
    // Implement user document persistence here.
  }
}

export default new DocumentsRepository();
