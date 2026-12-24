import logger from "../config/logger.js";
import documentsRepository from "../repository/documents-repository.js";
import base64ToUrl from "../utils/base64-to-url.js";
import AppError from "../utils/error-class.js";

class DocumentsService {
  constructor(documentsRepository) {
    this.documentsRepository = documentsRepository;
  }

  async createDocuments(id, documents_info) {
    try {
      documents_info.user_id = id;

      if (documents_info.aadhaar_card_image) {
        const [aadhaar_url] = await base64ToUrl([
          documents_info.aadhaar_card_image,
        ]);

        documents_info.aadhaar_card_image = aadhaar_url;
      }

      /* converting base64 to url for the pan image */

      if (documents_info.pan_card_image) {
        const [pan_url] = await base64ToUrl([documents_info.pan_card_image]);

        documents_info.pan_card_image = pan_url;
      }

      /* converting base64 to url for the license image */

      if (documents_info.license_image) {
        const [license_url] = await base64ToUrl([documents_info.license_image]);

        documents_info.license_image = license_url;
      }

      return await this.documentsRepository.create(documents_info);
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      logger.error("catch documents-service createDocuments", error);
      throw new AppError("Failed to create documents.", 500);
    }
  }

  async getUsersWithDocuments() {
    try {
      return await this.documentsRepository.findUsersWithDocuments();
    } catch (error) {
      logger.error("catch documents-service getUsersWithDocuments", error);
      throw new AppError("Failed to fetch users with documents", 500);
    }
  }

  async getUserDocumentsById(_id) {
    try {
      return await this.documentsRepository.findDocumentByUserId(_id);
    } catch (error) {
      logger.error("catch documents-service getUserDocumentsById", error);
      throw new AppError("Failed to fetch user documents", 500);
    }
  }

  async updateUserDocument(user_id, user_documents) {
    try {
      const user_data = await this.documentsRepository.findById(user_id);

      if (!user_data) {
        throw new AppError("document not found for this user id", 500);
      }

      const statuses = [
        user_documents.aadhaar_status ?? user_data.aadhaar_status,
        user_documents.pan_status ?? user_data.pan_status,
        user_documents.license_status ?? user_data.license_status,
      ];

      user_documents.is_user_verified = statuses.every(
        (status) => status === "approved",
      );

      if (user_documents.aadhaar_status === "approved") {
        user_documents.aadhaar_rejection_reason = null;
      }

      if (user_documents.pan_status === "approved") {
        user_documents.pan_rejection_reason = null;
      }

      if (user_documents.license_status === "approved") {
        user_documents.license_rejection_reason = null;
      }

      return await this.documentsRepository.updateById(user_id, user_documents);
    } catch (error) {
      logger.error("catch documents-service getUsersWithDocuments", error);
      throw new AppError("Failed to fetch users with documents", 500);
    }
  }

  async updateUserDocuments(document_id, user_documents) {
    // Implement user document updates here.
    try {
      const document = await this.documentsRepository.findById(document_id);

      if (!document) {
        throw new AppError("document not found for this user id", 500);
      }

      for (const [key, value] of Object.entries(user_documents)) {
        const [image_url] = await base64ToUrl([value]);
        user_documents[key] = image_url;
      }

      return await this.documentsRepository.updateById(
        document._id,
        user_documents,
      );
    } catch (error) {
      logger.error("catch documents-service updateUserDocuments", error);
      throw new AppError("Failed to update user document", 500);
    }
  }
}

export default new DocumentsService(documentsRepository);
