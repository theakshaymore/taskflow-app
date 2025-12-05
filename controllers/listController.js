import List from "../models/List.js";
import Card from "../models/Card.js";
import Activity from "../models/Activity.js";

// Create list
export const createList = async (req, res) => {
  try {
    const { title, board } = req.body;

    // Get max position
    const maxPosition = await List.findOne({ board }).sort("-position");
    const position = maxPosition ? maxPosition.position + 1 : 0;

    const list = await List.create({
      title,
      board,
      position,
    });

    // Create Activity
    const activity = await Activity.create({
      user: req.user._id,
      action: "created",
      entityType: "List",
      entityId: list._id,
      entityTitle: list.title,
      board: board,
    });
    await activity.populate("user", "name email");

    // Socket Emit
    const io = req.app.get("io");
    io.to(board).emit("list-created", list);
    io.to(board).emit("activity-new", activity);

    res.status(201).json(list);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update list
export const updateList = async (req, res) => {
  try {
    const list = await List.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });

    if (!list) {
      return res.status(404).json({ message: "List not found" });
    }

    res.json(list);

    // Create Activity
    const activity = await Activity.create({
      user: req.user._id,
      action: "updated",
      entityType: "List",
      entityId: list._id,
      entityTitle: list.title,
      board: list.board,
    });
    await activity.populate("user", "name email");

    // Socket Emit
    const io = req.app.get("io");
    io.to(list.board.toString()).emit("list-updated", list);
    io.to(list.board.toString()).emit("activity-new", activity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete list
export const deleteList = async (req, res) => {
  try {
    const list = await List.findById(req.params.id);

    if (!list) {
      return res.status(404).json({ message: "List not found" });
    }

    // Delete all cards in list
    await Card.deleteMany({ list: list._id });
    await List.findByIdAndDelete(req.params.id);

    res.json({ message: "List deleted" });

    // Create Activity
    const activity = await Activity.create({
      user: req.user._id,
      action: "deleted",
      entityType: "List",
      entityId: list._id,
      entityTitle: list.title,
      board: list.board,
    });
    await activity.populate("user", "name email");

    // Socket Emit
    const io = req.app.get("io");
    io.to(list.board.toString()).emit("list-deleted", list._id);
    io.to(list.board.toString()).emit("activity-new", activity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Reorder lists
export const reorderLists = async (req, res) => {
  try {
    const { lists } = req.body; // [{ id, position }]

    const updatePromises = lists.map((item) =>
      List.findByIdAndUpdate(item.id, { position: item.position })
    );

    await Promise.all(updatePromises);

    res.json({ message: "Lists reordered" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
