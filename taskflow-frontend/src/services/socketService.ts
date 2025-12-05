import { io, Socket } from "socket.io-client";

class SocketService {
  private socket: Socket | null = null;

  connect() {
    this.socket = io("http://localhost:5900", {
      withCredentials: true,
    });

    this.socket.on("connect", () => {
      console.log("Socket connected:", this.socket?.id);
    });

    this.socket.on("disconnect", () => {
      console.log("Socket disconnected");
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinBoard(boardId: string) {
    this.socket?.emit("join-board", boardId);
  }

  leaveBoard(boardId: string) {
    this.socket?.emit("leave-board", boardId);
  }

  emitCardUpdate(data: any) {
    this.socket?.emit("card-updated", data);
  }

  emitCardMove(data: any) {
    this.socket?.emit("card-moved", data);
  }

  emitListUpdate(data: any) {
    this.socket?.emit("list-updated", data);
  }

  onCardUpdate(callback: (data: any) => void) {
    this.socket?.on("card-updated", callback);
  }

  onCardMove(callback: (data: any) => void) {
    this.socket?.on("card-moved", callback);
  }

  onListUpdate(callback: (data: any) => void) {
    this.socket?.on("list-updated", callback);
  }

  onActivityNew(callback: (data: any) => void) {
    this.socket?.on("activity-new", callback);
  }

  onCardCreated(callback: (data: any) => void) {
    this.socket?.on("card-created", callback);
  }

  onCardDeleted(callback: (data: any) => void) {
    this.socket?.on("card-deleted", callback);
  }

  onListCreated(callback: (data: any) => void) {
    this.socket?.on("list-created", callback);
  }

  onListDeleted(callback: (data: any) => void) {
    this.socket?.on("list-deleted", callback);
  }

  getSocket() {
    return this.socket;
  }
}

export const socketService = new SocketService();
