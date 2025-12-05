export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface Board {
  _id: string;
  title: string;
  description: string;
  background: string;
  shareToken?: string;
  owner: User;
  members: { user: User; role: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface List {
  _id: string;
  title: string;
  board: string;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface Card {
  _id: string;
  title: string;
  description: string;
  list: string;
  board: string;
  position: number;
  labels: { name: string; color: string }[];
  members: User[];
  dueDate?: string;
  checklist: { text: string; completed: boolean }[];
  comments: { user: User; text: string; createdAt: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface BoardData {
  board: Board;
  lists: List[];
  cards: Card[];
}

export interface Activity {
  _id: string;
  user: User;
  action: string;
  entityType: string;
  entityId: string;
  entityTitle: string;
  board: string;
  details?: any;
  createdAt: string;
  updatedAt: string;
}
