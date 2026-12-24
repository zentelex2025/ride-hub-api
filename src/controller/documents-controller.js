import documentsService from "../services/documents-service.js";

const documents_controller = {
  create: async (req, res, next) => {
    try {
      const { id } = req.user;
      const documents_info = req.body;

      await documentsService.createDocuments(id, documents_info);

      res.status(201).json({
        success: true,
        message: "Documents uploaded successfully",
        data: null,
      });
    } catch (error) {
      next(error);
    }
  },

  getAllUsersDocuments: async (req, res, next) => {
    try {
      const users = await documentsService.getUsersWithDocuments();

      res.status(200).json({
        success: true,
        message: "Users with documents fetched successfully",
        data: users,
      });
    } catch (error) {
      next(error);
    }
  },
  getMyDocuments: async (req, res, next) => {
    try {
      const { _id } = req.params;
      const data = await documentsService.getUserDocumentsById(_id);

      res.status(200).json({
        success: true,
        message: "User documents fetched successfully",
        data: data,
      });
    } catch (error) {
      next(error);
    }
  },

  updateUserDocumentsStatus: async (req, res, next) => {
    try {
      const { user_id } = req.params;
      await documentsService.updateUserDocument(user_id, req.body);

      res.status(200).json({
        success: true,
        message: "User documents updated successfully.",
        data: null,
      });
    } catch (error) {
      next(error);
    }
  },

  updateUserDocuments: async (req, res, next) => {
    try {
      const { document_id } = req.params;
      const body = req.body;

      const data = await documentsService.updateUserDocuments(
        document_id,
        body,
      );

      res.status(200).json({
        success: true,
        message: "User documents updated successfully",
        data: data,
      });
    } catch (error) {
      next(error);
    }
  },
};

export default documents_controller;
