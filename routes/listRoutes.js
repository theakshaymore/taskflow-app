import express from "express";
import {
  createList,
  updateList,
  deleteList,
  reorderLists,
} from "../controllers/listController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);

router.post("/", createList);
router.put("/reorder", reorderLists);
router.put("/:id", updateList);
router.delete("/:id", deleteList);

export default router;
