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

export default router;
