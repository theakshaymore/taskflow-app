import { Draggable } from "@hello-pangea/dnd";
import type { Card } from "../../types";

interface DraggableCardProps {
  card: Card;
  index: number;
  onClick: () => void;
}

export default function DraggableCard({
  card,
  index,
  onClick,
}: DraggableCardProps) {
  return (
    <Draggable draggableId={card._id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`group relative bg-white rounded-lg p-3 cursor-pointer transition-all border-2 border-transparent hover:border-primary/50 ${
            snapshot.isDragging
              ? "shadow-2xl rotate-2 scale-105 ring-2 ring-primary z-50 bg-blue-50"
              : "shadow-sm hover:shadow-md hover:bg-gray-50/50"
          }`}
          style={{
            ...provided.draggableProps.style,
            boxShadow: snapshot.isDragging
              ? "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)"
              : "0 1px 0 rgba(9,30,66,0.25)",
          }}
          onClick={onClick}
        >
          {/* Edit Pencil (hidden by default, shown on hover like Trello) */}
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button className="btn btn-xs btn-ghost btn-square rounded hover:bg-gray-200">
              ✎
            </button>
          </div>

          <div className="min-h-[24px]">
            {card.labels && card.labels.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-2">
                {card.labels.map((label, i) => (
                  <span
                    key={i}
                    className="h-2 w-10 rounded-full block transition-transform hover:scale-110"
                    style={{ backgroundColor: label.color }}
                    title={label.name}
                  ></span>
                ))}
              </div>
            )}

            <p className="text-[#172b4d] text-sm leading-5 font-medium pr-6 break-words">
              {card.title}
            </p>

            {/* Icons row (Checklist, Comments, due date etc if they exist) */}
            {(card.checklist?.length > 0 || card.comments?.length > 0) && (
              <div className="flex gap-3 mt-2 text-gray-500 text-xs">
                {card.checklist?.length > 0 && (
                  <div
                    className={`flex items-center gap-1 ${
                      card.checklist.every((i) => i.completed)
                        ? "text-green-600 bg-green-100 px-1 rounded"
                        : ""
                    }`}
                  >
                    <span>☑</span>
                    <span>
                      {card.checklist.filter((i) => i.completed).length}/
                      {card.checklist.length}
                    </span>
                  </div>
                )}
                {card.comments?.length > 0 && (
                  <div className="flex items-center gap-1">
                    <span>💬</span>
                    <span>{card.comments.length}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
}
