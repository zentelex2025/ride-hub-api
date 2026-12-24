import express from "express";
import documents_controller from "../controller/documents-controller.js";
import authorizationMiddleware from "../middleware/authorization-middleware.js";

const router = express();

router.post(
  "/",
  authorizationMiddleware(["super-admin", "user"])([
    "create",
    "update",
    "delete",
  ]),
  documents_controller.create,
);
router.get(
  "/",
  authorizationMiddleware(["super-admin", "admin"])(["read", "update"]),
  documents_controller.getAllUsersDocuments,
);
router.get(
  "/:_id",
  authorizationMiddleware(["super-admin", "user"])(["read"]),
  documents_controller.getMyDocuments,
);
router.patch(
  "/user-document/:document_id",
  authorizationMiddleware(["super-admin", "user"])(["update"]),
  documents_controller.updateUserDocuments,
);
router.patch(
  "/:user_id",
  authorizationMiddleware(["super-admin", "admin"])(["update"]),
  documents_controller.updateUserDocumentsStatus,
);

export default router;
