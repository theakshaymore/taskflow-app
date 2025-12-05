import express from "express";
import {
  getBoards,
  getBoard,
  createBoard,
  updateBoard,
  deleteBoard,
  joinBoard,
} from "../controllers/boardController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect); // All routes protected

router.route("/").get(getBoards).post(createBoard);

router.get("/share/:shareToken", joinBoard);

router.route("/:id").get(getBoard).put(updateBoard).delete(deleteBoard);

export default router;
