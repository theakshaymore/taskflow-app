import { useState } from "react";
import api from "../../services/api";
import type { Card } from "../../types";

interface CardModalProps {
  card: Card;
  onClose: () => void;
  onUpdate: (card: Card) => void;
  onDelete: (cardId: string) => void;
}

const PREDEFINED_COLORS = [
  { name: "Red", color: "#EF4444" },
  { name: "Yellow", color: "#F59E0B" },
  { name: "Green", color: "#10B981" },
  { name: "Blue", color: "#3B82F6" },
  { name: "Purple", color: "#8B5CF6" },
  { name: "Pink", color: "#EC4899" },
  { name: "Orange", color: "#F97316" },
];

export default function CardModal({
  card,
  onClose,
  onUpdate,
  onDelete,
}: CardModalProps) {
  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description);
  const [labels, setLabels] = useState(card.labels || []);
  const [checklist, setChecklist] = useState(card.checklist || []);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await api.put(`/cards/${card._id}`, {
        title,
        description,
        labels,
        checklist,
      });
      onUpdate(response.data);
      onClose();
    } catch (error) {
      console.error("Failed to update card:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this card?")) return;

    setDeleting(true);
    try {
      await api.delete(`/cards/${card._id}`);
      onDelete(card._id);
      onClose();
    } catch (error) {
      console.error("Failed to delete card:", error);
    } finally {
      setDeleting(false);
    }
  };

  const handleGenerateChecklist = async () => {
    setGenerating(true);
    try {
      const response = await api.post(`/cards/${card._id}/generate-checklist`);
      setChecklist(response.data.checklist); // Update local state immediately
      onUpdate(response.data);
    } catch (error) {
      console.error("Failed to generate checklist:", error);
      alert("Failed to generate checklist. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const toggleChecklist = (index: number) => {
    const newChecklist = [...checklist];
    newChecklist[index].completed = !newChecklist[index].completed;
    setChecklist(newChecklist);
  };

  const toggleLabel = (colorDef: { name: string; color: string }) => {
    const exists = labels.find((l) => l.color === colorDef.color);
    if (exists) {
      setLabels(labels.filter((l) => l.color !== colorDef.color));
    } else {
      setLabels([...labels, colorDef]);
    }
  };

  return (
    <div className="modal modal-open bg-black/50 backdrop-blur-sm">
      <div className="modal-box w-11/12 max-w-4xl p-0 overflow-hidden bg-base-100 shadow-2xl rounded-xl">
        {/* Header Image/Color bar could go here if added later */}

        <div className="flex flex-col md:flex-row h-[80vh] md:h-auto">
          {/* Main Content Column */}
          <div className="flex-1 p-6 md:p-8 overflow-y-auto">
            {/* Title Section */}
            <div className="mb-6">
              <input
                type="text"
                className="input input-ghost text-2xl font-bold w-full focus:bg-base-200 px-2 -ml-2 rounded-lg"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Card Title"
              />
              <div className="text-sm text-gray-500 mt-1 pl-1">
                in list <span className="font-medium underline">To Do</span>{" "}
                {/* Placeholder for list name if available */}
              </div>
            </div>

            {/* Labels Section (Mobile/Top) */}
            {labels.length > 0 && (
              <div className="mb-6">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Labels
                </h4>
                <div className="flex gap-2 flex-wrap">
                  {labels.map((label, index) => (
                    <span
                      key={index}
                      className="badge border-0 text-white font-medium py-3 px-4 rounded"
                      style={{ backgroundColor: label.color }}
                    >
                      {label.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Description Section */}
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">≡</span>
                <h3 className="text-lg font-semibold">Description</h3>
              </div>
              <textarea
                className="textarea textarea-bordered textarea-ghost w-full h-32 text-base focus:bg-base-100 transition-colors"
                placeholder="Add a more detailed description..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Checklist Section */}
            {(checklist.length > 0 || generating) && (
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">☑</span>
                    <h3 className="text-lg font-semibold">Checklist</h3>
                  </div>
                  {checklist.length > 0 && (
                    <div className="text-xs text-gray-500">
                      {Math.round(
                        (checklist.filter((i) => i.completed).length /
                          checklist.length) *
                          100
                      )}
                      % completed
                    </div>
                  )}
                </div>

                {/* Progress Bar */}
                {checklist.length > 0 && (
                  <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                    <div
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{
                        width: `${
                          (checklist.filter((i) => i.completed).length /
                            checklist.length) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                )}

                <div className="space-y-3">
                  {checklist.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 group hover:bg-base-200/50 p-2 -mx-2 rounded transition-colors cursor-pointer"
                      onClick={() => toggleChecklist(index)}
                    >
                      <input
                        type="checkbox"
                        className="checkbox checkbox-sm checkbox-primary mt-1"
                        checked={item.completed}
                        onChange={() => toggleChecklist(index)}
                      />
                      <span
                        className={`flex-1 transition-all ${
                          item.completed
                            ? "line-through text-gray-400"
                            : "text-base-content"
                        }`}
                      >
                        {item.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Comments Section */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-lg">💬</span>
                <h3 className="text-lg font-semibold">Activity</h3>
              </div>

              <div className="space-y-4">
                {/* Future: Add Comment Input Here */}

                {card.comments && card.comments.length > 0 ? (
                  card.comments.map((comment, index) => (
                    <div key={index} className="flex gap-3">
                      <div className="avatar placeholder">
                        <div className="bg-neutral text-neutral-content rounded-full w-8 h-8">
                          <span className="text-xs">
                            {comment.user.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm">
                            {comment.user.name}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(comment.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <div className="bg-base-200 p-3 rounded-lg mt-1 text-sm shadow-sm inline-block">
                          {comment.text}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-400 italic text-sm ml-10">
                    No comments yet.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar Column */}
          <div className="w-full md:w-64 bg-base-200/50 p-6 md:p-8 flex flex-col gap-6 border-l border-base-200 h-full overflow-y-auto">
            <button
              className="btn btn-sm btn-circle btn-ghost absolute right-4 top-4 z-10"
              onClick={onClose}
            >
              ✕
            </button>
            <div className="mt-8 md:mt-0">
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                Add to card
              </h4>

              <div className="flex flex-col gap-2">
                <button
                  className={`btn btn-sm justify-start normal-case gap-2 ${
                    generating ? "loading" : "btn-outline"
                  }`}
                  onClick={handleGenerateChecklist}
                  disabled={generating}
                >
                  {!generating && <span>✨</span>}
                  AI Checklist
                </button>
              </div>

              <div className="divider my-4"></div>

              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                Labels
              </h4>
              <div className="grid grid-cols-4 gap-2 mb-2">
                {PREDEFINED_COLORS.map((color) => {
                  const isSelected = labels.some(
                    (l) => l.color === color.color
                  );
                  return (
                    <button
                      key={color.color}
                      type="button"
                      className={`w-8 h-8 rounded transition-all hover:scale-110 ${
                        isSelected
                          ? "ring-2 ring-offset-1 ring-gray-400 scale-110"
                          : ""
                      }`}
                      style={{ backgroundColor: color.color }}
                      onClick={() => toggleLabel(color)}
                      title={color.name}
                    />
                  );
                })}
              </div>

              <div className="divider my-4"></div>

              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                Actions
              </h4>
              <div className="flex flex-col gap-2">
                <button
                  className="btn btn-sm btn-error btn-outline justify-start normal-case gap-2"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  🗑️ Delete Card
                </button>
              </div>
            </div>

            <div className="mt-auto pt-6">
              <button
                className={`btn btn-primary w-full ${saving ? "loading" : ""}`}
                onClick={handleSave}
                disabled={saving}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
