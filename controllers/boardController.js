import Board from "../models/Board.js";
import List from "../models/List.js";
import Card from "../models/Card.js";
import crypto from "crypto";

// Get all boards for user
export const getBoards = async (req, res) => {
  try {
    const boards = await Board.find({
      $or: [{ owner: req.user._id }, { "members.user": req.user._id }],
    }).populate("owner", "name email");

    res.json(boards);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single board
export const getBoard = async (req, res) => {
  try {
    const board = await Board.findById(req.params.id)
      .populate("owner", "name email")
      .populate("members.user", "name email");

    if (!board) {
      return res.status(404).json({ message: "Board not found" });
    }

    // Ensure shareToken exists (for legacy boards)
    if (!board.shareToken) {
      board.shareToken = crypto.randomBytes(16).toString("hex");
      await board.save();
    }

    // Get lists and cards
    const lists = await List.find({ board: board._id }).sort("position");
    const cards = await Card.find({ board: board._id })
      .populate("members", "name email")
      .sort("position");

    res.json({ board, lists, cards });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create board
export const createBoard = async (req, res) => {
  try {
    const { title, description, background } = req.body;

    const shareToken = crypto.randomBytes(16).toString("hex");

    const board = await Board.create({
      title,
      description,
      background,
      shareToken,
      owner: req.user._id,
      members: [{ user: req.user._id, role: "admin" }],
    });

    res.status(201).json(board);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update board
export const updateBoard = async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);

    if (!board) {
      return res.status(404).json({ message: "Board not found" });
    }

    // Check ownership
    if (board.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const updatedBoard = await Board.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(updatedBoard);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete board
export const deleteBoard = async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);

    if (!board) {
      return res.status(404).json({ message: "Board not found" });
    }

    // Check ownership
    if (board.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    // Delete all lists and cards
    await List.deleteMany({ board: board._id });
    await Card.deleteMany({ board: board._id });
    await Board.findByIdAndDelete(req.params.id);

    res.json({ message: "Board deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Join board via share token
export const joinBoard = async (req, res) => {
  try {
    const { shareToken } = req.params;

    const board = await Board.findOne({ shareToken });

    if (!board) {
      return res.status(404).json({ message: "Invalid share link" });
    }

    // Check if user is already a member
    const isMember = board.members.some(
      (member) => member.user.toString() === req.user._id.toString()
    );

    if (!isMember) {
      board.members.push({ user: req.user._id, role: "member" });
      await board.save();
    }

    // Return the board ID so frontend can redirect
    res.json({ boardId: board._id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
