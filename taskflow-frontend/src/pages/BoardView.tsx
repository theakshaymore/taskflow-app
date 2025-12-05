import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { DragDropContext, type DropResult } from "@hello-pangea/dnd";
import { useBoardStore } from "../store/boardStore";
import { useAuthStore } from "../store/authStore";
import DroppableList from "../components/list/DroppableList";
import api from "../services/api";
import type { Card } from "../types";
import CardModal from "../components/card/CardModal";
import ActivityFeed from "../components/board/ActivityFeed";
import { socketService } from "../services/socketService";

export default function BoardView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    currentBoard,
    lists,
    cards,
    setCurrentBoard,
    setLists,
    setCards,
    addCard,
    updateCard,
    deleteCard,
  } = useBoardStore();
  const [loading, setLoading] = useState(true);
  const [showListModal, setShowListModal] = useState(false);
  const [showCardModal, setShowCardModal] = useState(false);
  const [selectedListId, setSelectedListId] = useState("");
  const [listTitle, setListTitle] = useState("");
  const [cardTitle, setCardTitle] = useState("");
  const [creating, setCreating] = useState(false);

  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [copied, setCopied] = useState(false);
  const [showActivity, setShowActivity] = useState(false);

  const handleShare = async () => {
    if (currentBoard?.shareToken) {
      const shareUrl = `${window.location.origin}/join/${currentBoard.shareToken}`;
      try {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error("Failed to copy:", err);
        alert(`Share this link: ${shareUrl}`);
      }
    }
  };

  // Socket connection
  useEffect(() => {
    socketService.connect();

    return () => {
      if (id) {
        socketService.leaveBoard(id);
      }
      socketService.disconnect();
    };
  }, []);

  // Join board and listen for updates
  useEffect(() => {
    if (id) {
      socketService.joinBoard(id);

      // Listen for card updates
      socketService.onCardUpdate((data) => {
        if (data.deleted) {
          deleteCard(data.cardId);
        } else {
          updateCard(data.card._id, data.card);
        }
      });

      // Listen for card moves
      socketService.onCardMove((data) => {
        updateCard(data.cardId, {
          list: data.destListId,
          position: data.position,
        });
      });

      // Listen for list updates
      socketService.onListUpdate((data) => {
        setLists([...lists, data.list]);
      });
    }

    return () => {
      if (id) {
        socketService.leaveBoard(id);
      }
    };
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchBoard();
    }
  }, [id]);

  const fetchBoard = async () => {
    try {
      const response = await api.get(`/boards/${id}`);
      setCurrentBoard(response.data.board);
      setLists(response.data.lists);
      setCards(response.data.cards);
    } catch (error) {
      console.error("Failed to fetch board:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      const response = await api.post("/lists", {
        title: listTitle,
        board: id,
      });
      setLists([...lists, response.data]);
      setListTitle("");
      setShowListModal(false);
    } catch (error) {
      console.error("Failed to create list:", error);
    } finally {
      setCreating(false);
    }
  };

  const handleCreateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      const response = await api.post("/cards", {
        title: cardTitle,
        list: selectedListId,
        board: id,
      });
      addCard(response.data);
      setCardTitle("");
      setShowCardModal(false);
    } catch (error) {
      console.error("Failed to create card:", error);
    } finally {
      setCreating(false);
    }
  };

  const handleDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    )
      return;

    const card = cards.find((c) => c._id === draggableId);
    if (!card) return;

    updateCard(card._id, {
      list: destination.droppableId,
      position: destination.index,
    });

    try {
      await api.post("/cards/move", {
        cardId: draggableId,
        sourceListId: source.droppableId,
        destListId: destination.droppableId,
        position: destination.index,
      });

      // Emit socket event for real-time update
      socketService.emitCardMove({
        boardId: id,
        cardId: draggableId,
        destListId: destination.droppableId,
        position: destination.index,
      });
    } catch (error) {
      console.error("Failed to move card:", error);
      updateCard(card._id, {
        list: source.droppableId,
        position: source.index,
      });
    }
  };

  const openCardModal = (listId: string) => {
    setSelectedListId(listId);
    setShowCardModal(true);
  };

  const handleCardClick = (card: Card) => {
    setSelectedCard(card);
  };

  const handleCardUpdate = (updatedCard: Card) => {
    updateCard(updatedCard._id, updatedCard);
    if (selectedCard && selectedCard._id === updatedCard._id) {
      setSelectedCard(updatedCard);
    }
    // Emit socket event for real-time update
    socketService.emitCardUpdate({
      boardId: id,
      card: updatedCard,
    });
  };

  const handleCardDelete = (cardId: string) => {
    deleteCard(cardId);
    // Emit socket event for real-time delete
    socketService.emitCardUpdate({
      boardId: id,
      cardId,
      deleted: true,
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  return (
    <div
      className="h-screen flex flex-col overflow-hidden"
      style={{ backgroundColor: currentBoard?.background || "#0079bf" }}
    >
      <div className="navbar bg-black/30 backdrop-blur-md text-white min-h-[56px] h-[56px] px-6 border-b border-white/10 shadow-lg justify-between z-50">
        <div className="flex items-center gap-4">
          <div
            className="flex items-center gap-2 cursor-pointer hover:bg-white/20 px-3 py-1.5 rounded-md transition-all group"
            onClick={() => navigate("/dashboard")}
          >
            <span className="text-xl group-hover:-translate-x-1 transition-transform">
              ←
            </span>
            <span className="font-bold text-lg tracking-tight">TaskFlow</span>
          </div>
          <div className="h-6 w-px bg-white/20 mx-2"></div>
          <h1 className="font-bold text-xl px-2">{currentBoard?.title}</h1>
        </div>

        <div className="flex items-center gap-3">
          {/* Share Button */}
          <button
            className="btn btn-sm btn-ghost text-white/90 hover:bg-white/20 gap-2 font-normal hidden sm:flex"
            onClick={handleShare}
          >
            <span>{copied ? "✅" : "👥"}</span>
            {copied ? "Copied!" : "Share"}
          </button>

          <button
            className={`btn btn-sm btn-ghost text-white/90 hover:bg-white/20 gap-2 font-normal hidden sm:flex ${
              showActivity ? "bg-white/20" : ""
            }`}
            onClick={() => setShowActivity(!showActivity)}
          >
            <span>⚡</span> Activity
          </button>

          <div className="h-6 w-px bg-white/20 mx-2 hidden sm:block"></div>
          <div className="avatar placeholder cursor-pointer hover:scale-105 transition-transform ring-2 ring-white/30 ring-offset-2 ring-offset-transparent rounded-full">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold text-sm shadow-md">
              <span>{user?.name?.charAt(0).toUpperCase()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Board Content */}
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 overflow-x-auto overflow-y-hidden">
          <DragDropContext onDragEnd={handleDragEnd}>
            <div className="h-full flex items-start p-4 space-x-4">
              {/* Lists */}
              {lists.map((list) => {
                const listCards = cards.filter(
                  (card) => card.list === list._id
                );
                return (
                  <DroppableList
                    key={list._id}
                    list={list}
                    cards={listCards}
                    onAddCard={openCardModal}
                    onCardClick={handleCardClick}
                  />
                );
              })}

              {/* Add List Button - Styled to match Trello */}
              <div className="w-72 flex-shrink-0 pt-1">
                <button
                  className="w-full bg-white/20 hover:bg-black/20 text-white placeholder-white font-medium py-3 px-4 rounded-xl text-left transition-all backdrop-blur-sm shadow-sm flex items-center gap-2"
                  onClick={() => setShowListModal(true)}
                >
                  <span className="text-xl font-light">+</span>
                  <span>Add another list</span>
                </button>
              </div>
            </div>
          </DragDropContext>
        </div>
        <div
          className={`border-l border-base-300 bg-base-100 transition-all duration-300 ease-in-out h-full ${
            showActivity
              ? "w-80 p-2 opacity-100"
              : "w-0 p-0 opacity-0 overflow-hidden"
          }`}
        >
          {id && <ActivityFeed boardId={id} />}
        </div>
      </div>

      {/* Create List Modal */}
      {showListModal && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg mb-4">Create New List</h3>
            <form onSubmit={handleCreateList}>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">List Title</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter list title"
                  className="input input-bordered"
                  value={listTitle}
                  onChange={(e) => setListTitle(e.target.value)}
                  required
                />
              </div>
              <div className="modal-action">
                <button
                  type="button"
                  className="btn"
                  onClick={() => setShowListModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`btn btn-primary ${creating ? "loading" : ""}`}
                  disabled={creating}
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Card Modal */}
      {showCardModal && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg mb-4">Create New Card</h3>
            <form onSubmit={handleCreateCard}>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Card Title</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter card title"
                  className="input input-bordered"
                  value={cardTitle}
                  onChange={(e) => setCardTitle(e.target.value)}
                  required
                />
              </div>
              <div className="modal-action">
                <button
                  type="button"
                  className="btn"
                  onClick={() => setShowCardModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`btn btn-primary ${creating ? "loading" : ""}`}
                  disabled={creating}
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Card Details Modal */}
      {selectedCard && (
        <CardModal
          card={selectedCard}
          onClose={() => setSelectedCard(null)}
          onUpdate={handleCardUpdate}
          onDelete={handleCardDelete}
        />
      )}
    </div>
  );
}
