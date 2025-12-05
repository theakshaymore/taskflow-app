import Card from "../models/Card.js";
import Activity from "../models/Activity.js";
import axios from "axios";

// Create card
export const createCard = async (req, res) => {
  try {
    const { title, list, board } = req.body;

    // Get max position in list
    const maxPosition = await Card.findOne({ list }).sort("-position");
    const position = maxPosition ? maxPosition.position + 1 : 0;

    const card = await Card.create({
      title,
      list,
      board,
      position,
    });

    // Create Activity
    const activity = await Activity.create({
      user: req.user._id,
      action: "created",
      entityType: "Card",
      entityId: card._id,
      entityTitle: card.title,
      board: board,
    });

    await activity.populate("user", "name email");

    // Socket Emit
    const io = req.app.get("io");
    io.to(board).emit("card-created", card);
    io.to(board).emit("activity-new", activity);

    res.status(201).json(card);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get card details
export const getCard = async (req, res) => {
  try {
    const card = await Card.findById(req.params.id)
      .populate("members", "name email")
      .populate("comments.user", "name email");

    if (!card) {
      return res.status(404).json({ message: "Card not found" });
    }

    res.json(card);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Generate checklist with AI
export const generateChecklist = async (req, res) => {
  try {
    const card = await Card.findById(req.params.id);

    if (!card) {
      return res.status(404).json({ message: "Card not found" });
    }

    const prompt = `You are a task management assistant. Generate 5-7 actionable checklist items for a card titled "${card.title}".
    Context: ${card.description}
    
    IMPORTANT: Return ONLY a raw JSON array of strings. Do not use Markdown formatting. Do not include numbering or explanations.
    Example: ["Research competitors", "Draft initial outline", "Review with team"]`;

    // List of free models to try in order
    const models = [
      "google/gemini-2.0-flash-exp:free",
      "mistralai/mistral-7b-instruct:free",
      "huggingfaceh4/zephyr-7b-beta:free",
      "meta-llama/llama-3.2-3b-instruct:free",
      "openchat/openchat-7b:free",
    ];

    let items = null;
    let lastError = null;

    for (const model of models) {
      try {
        console.log(`Trying model: ${model}`);
        const response = await axios.post(
          "https://openrouter.ai/api/v1/chat/completions",
          {
            model: model,
            messages: [
              {
                role: "user",
                content: prompt,
              },
            ],
            temperature: 0.7,
          },
          {
            headers: {
              Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
              "Content-Type": "application/json",
              "HTTP-Referer": "http://localhost:5173",
            },
            timeout: 10000,
          }
        );

        const content = response.data.choices[0].message.content;
        console.log(
          `Model ${model} response:`,
          content.substring(0, 50) + "..."
        );

        // Robust JSON extraction
        const jsonMatch = content.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          try {
            const parsed = JSON.parse(jsonMatch[0]);
            if (Array.isArray(parsed) && parsed.length > 0) {
              items = parsed;
              console.log(`Successfully generated items with ${model}`);
              break; // Success!
            }
          } catch (e) {
            console.warn(`Model ${model} returned invalid JSON:`, e.message);
          }
        } else {
          console.warn(`Model ${model} did not return a JSON array.`);
        }
      } catch (error) {
        console.error(
          `Model ${model} failed:`,
          error.response?.data?.error?.message || error.message
        );
        lastError = error;
      }
    }

    if (!items) {
      console.error("All models failed to generate checklist.");
      return res.status(500).json({
        message:
          "Failed to generate checklist. AI services are busy. Please try again later.",
        details: lastError?.message,
      });
    }

    // Convert strings to checklist objects
    const checklistItems = items.map((text) => ({
      text: typeof text === "string" ? text : JSON.stringify(text),
      completed: false,
    }));

    // Add to existing checklist
    card.checklist = [...card.checklist, ...checklistItems];
    await card.save();

    // Create Activity
    const activity = await Activity.create({
      user: req.user._id,
      action: "updated",
      entityType: "Card",
      entityId: card._id,
      entityTitle: card.title,
      board: card.board,
      details: { updateType: "AI Checklist Generation" },
    });
    await activity.populate("user", "name email");

    // Socket Emit
    const io = req.app.get("io");
    io.to(card.board.toString()).emit("card-updated", card);
    io.to(card.board.toString()).emit("activity-new", activity);

    res.json(card);
  } catch (error) {
    console.error("AI Generation Critical Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// Update card
export const updateCard = async (req, res) => {
  try {
    const card = await Card.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    }).populate("members", "name email");

    if (!card) {
      return res.status(404).json({ message: "Card not found" });
    }

    res.json(card);

    // Create Activity
    const activity = await Activity.create({
      user: req.user._id,
      action: "updated",
      entityType: "Card",
      entityId: card._id,
      entityTitle: card.title,
      board: card.board,
    });
    await activity.populate("user", "name email");

    // Socket Emit
    const io = req.app.get("io");
    io.to(card.board.toString()).emit("card-updated", card);
    io.to(card.board.toString()).emit("activity-new", activity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete card
export const deleteCard = async (req, res) => {
  try {
    const card = await Card.findByIdAndDelete(req.params.id);

    if (!card) {
      return res.status(404).json({ message: "Card not found" });
    }

    res.json({ message: "Card deleted" });

    // Create Activity
    const activity = await Activity.create({
      user: req.user._id,
      action: "deleted",
      entityType: "Card",
      entityId: card._id,
      entityTitle: card.title,
      board: card.board,
    });
    await activity.populate("user", "name email");

    // Socket Emit
    const io = req.app.get("io");
    io.to(card.board.toString()).emit("card-deleted", card._id);
    io.to(card.board.toString()).emit("activity-new", activity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Move card
export const moveCard = async (req, res) => {
  try {
    const { cardId, sourceListId, destListId, position } = req.body;

    const card = await Card.findById(cardId);
    if (!card) {
      return res.status(404).json({ message: "Card not found" });
    }

    // Update card list and position
    card.list = destListId;
    card.position = position;
    await card.save();

    res.json(card);

    // Create Activity
    const activity = await Activity.create({
      user: req.user._id,
      action: "moved",
      entityType: "Card",
      entityId: card._id,
      entityTitle: card.title,
      board: card.board,
      details: { fromList: sourceListId, toList: destListId },
    });
    await activity.populate("user", "name email");

    // Socket Emit
    const io = req.app.get("io");
    io.to(card.board.toString()).emit("card-moved", card);
    io.to(card.board.toString()).emit("activity-new", activity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add comment
export const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const card = await Card.findById(req.params.id);

    if (!card) {
      return res.status(404).json({ message: "Card not found" });
    }

    card.comments.push({
      user: req.user._id,
      text,
      createdAt: new Date(),
    });

    await card.save();
    await card.populate("comments.user", "name email");

    res.json(card);

    // Create Activity
    const activity = await Activity.create({
      user: req.user._id,
      action: "commented",
      entityType: "Card",
      entityId: card._id,
      entityTitle: card.title,
      board: card.board,
    });
    await activity.populate("user", "name email");

    // Socket Emit
    const io = req.app.get("io");
    io.to(card.board.toString()).emit("card-updated", card);
    io.to(card.board.toString()).emit("activity-new", activity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
