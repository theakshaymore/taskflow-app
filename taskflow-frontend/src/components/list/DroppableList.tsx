import { Droppable } from "@hello-pangea/dnd";
import DraggableCard from "../board/DraggableCard";
import type { List, Card } from "../../types";

interface DroppableListProps {
  list: List;
  cards: Card[];
  onAddCard: (listId: string) => void;
  onCardClick: (card: Card) => void;
}

export default function DroppableList({
  list,
  cards,
  onAddCard,
  onCardClick,
}: DroppableListProps) {
  return (
    <div className="bg-[#f1f2f4] rounded-xl w-72 flex-shrink-0 flex flex-col max-h-full shadow-lg border border-white/50">
      {/* List Header */}
      <div className="p-3 pb-2 flex justify-between items-center handle">
        <h3 className="font-bold text-[#172b4d] text-sm px-2 cursor-pointer w-full">
          {list.title}
        </h3>
        <button className="btn btn-ghost btn-xs btn-square text-gray-500 hover:bg-gray-200 rounded">
          •••
        </button>
      </div>

      {/* Cards Area */}
      <Droppable droppableId={list._id}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 overflow-y-auto px-2 mx-1 mb-1 transition-colors ${
              snapshot.isDraggingOver
                ? "bg-blue-100/50 rounded-lg min-h-[100px]"
                : "min-h-[20px]"
            } scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent`}
          >
            <div className="flex flex-col gap-2 pb-2">
              {cards.map((card, index) => (
                <DraggableCard
                  key={card._id}
                  card={card}
                  index={index}
                  onClick={() => onCardClick(card)}
                />
              ))}
              {provided.placeholder}
            </div>
          </div>
        )}
      </Droppable>

      {/* List Footer */}
      <div className="p-2 pt-0 pb-3">
        <button
          className="w-full text-left text-[#5e6c84] hover:bg-gray-200/80 hover:text-[#172b4d] rounded-lg py-2 px-3 text-sm font-medium transition-all flex items-center gap-2"
          onClick={() => onAddCard(list._id)}
        >
          <span className="text-lg leading-none font-light">+</span> Add a card
        </button>
      </div>
    </div>
  );
}
