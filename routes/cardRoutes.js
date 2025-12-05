import express from "express";
import {
  createCard,
  getCard,
  updateCard,
  deleteCard,
  moveCard,
  addComment,
  generateChecklist,
} from "../controllers/cardController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);

router.post("/", createCard);
router.post("/move", moveCard);
router.get("/:id", getCard);
router.put("/:id", updateCard);
router.delete("/:id", deleteCard);
router.post("/:id/comments", addComment);
router.post("/:id/generate-checklist", generateChecklist);

export default router;
