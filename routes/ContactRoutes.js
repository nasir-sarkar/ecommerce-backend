import express from "express";
import { verifyToken, requireAdmin } from "../middleware/auth.js";
import {
  getContactInfo,
  updateContactInfo,
  submitContactForm,
  getContactSubmissions,
  deleteSubmission,
  deleteAllSubmissions,
} from "../controllers/ContactController.js";

const router = express.Router();


// CONTACT INFO (Admin + Public)
router.get("/info", getContactInfo);
router.put("/info", verifyToken, requireAdmin, updateContactInfo);


// CONTACT FORM (Public)
router.post("/submit", submitContactForm);


// CONTACT SUBMISSIONS (Admin)
router.get("/submissions", verifyToken, requireAdmin, getContactSubmissions);
router.delete("/submissions", verifyToken, requireAdmin, deleteAllSubmissions);
router.delete("/submission/:id", verifyToken, requireAdmin, deleteSubmission);


export default router;