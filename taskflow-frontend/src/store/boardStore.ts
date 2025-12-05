import { create } from "zustand";
import type { Board, List, Card } from "../types";

interface BoardState {
  boards: Board[];
  currentBoard: Board | null;
  lists: List[];
  cards: Card[];
  setBoards: (boards: Board[]) => void;
  setCurrentBoard: (board: Board | null) => void;
  setLists: (lists: List[]) => void;
  setCards: (cards: Card[]) => void;
  addList: (list: List) => void;
  addCard: (card: Card) => void;
  updateCard: (cardId: string, updates: Partial<Card>) => void;
  deleteCard: (cardId: string) => void;
}

export const useBoardStore = create<BoardState>((set) => ({
  boards: [],
  currentBoard: null,
  lists: [],
  cards: [],
  setBoards: (boards) => set({ boards }),
  setCurrentBoard: (board) => set({ currentBoard: board }),
  setLists: (lists) => set({ lists }),
  setCards: (cards) => set({ cards }),
  addList: (list) => set((state) => ({ lists: [...state.lists, list] })),
  addCard: (card) => set((state) => ({ cards: [...state.cards, card] })),
  updateCard: (cardId, updates) =>
    set((state) => ({
      cards: state.cards.map((card) =>
        card._id === cardId ? { ...card, ...updates } : card
      ),
    })),
  deleteCard: (cardId) =>
    set((state) => ({
      cards: state.cards.filter((card) => card._id !== cardId),
    })),
}));
