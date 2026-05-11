export type MessageSender = "user" | "ai";
export type MessageType = "text" | "image" | "search";

export interface Message {
  id?: string;
  content: string;
  sender: MessageSender;
  timestamp: any; // Firestore Timestamp
  type: MessageType;
  imageUrl?: string;
  searchQueries?: string[];
}

export interface Chat {
  id: string;
  title: string;
  userId: string;
  createdAt: any;
  updatedAt?: any;
}
