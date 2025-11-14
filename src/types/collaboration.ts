export interface User {
  id: string;
  name: string;
  lastActivity: number;
  isTyping?: boolean;
}

export interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  content: string;
  timestamp: number;
  expirationDate?: number;
}

export interface CounterState {
  value: number;
  lastUpdatedBy: string;
  lastUpdatedAt: number;
}

export enum MessageType {
  USER_JOIN = 'USER_JOIN',
  USER_LEAVE = 'USER_LEAVE',
  USER_TYPING = 'USER_TYPING',
  USER_STOPPED_TYPING = 'USER_STOPPED_TYPING',
  CHAT_MESSAGE = 'CHAT_MESSAGE',
  DELETE_MESSAGE = 'DELETE_MESSAGE',
  COUNTER_UPDATE = 'COUNTER_UPDATE',
  STATE_SYNC = 'STATE_SYNC',
  STATE_SYNC_RESPONSE = 'STATE_SYNC_RESPONSE',
}

export interface BroadcastPayload {
  type: MessageType;
  data: any;
}
