/**
 * Firestore Database Type Definitions
 */

import { Timestamp } from 'firebase/firestore';

// User Document
export interface UserDocument {
  id: string;
  email: string;
  displayName: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  role: 'admin' | 'user';
}

// Settings Document
export interface SettingsDocument {
  id: string; // userId
  difyApiKey: string; // 暗号化済み
  lineAccessToken: string; // 暗号化済み
  lineChannelSecret: string; // 暗号化済み
  isConfigured: boolean;
  lastTested: Timestamp | null;
  updatedAt: Timestamp;
}

// Decrypted Settings
export interface DecryptedSettings {
  difyApiKey: string;
  lineAccessToken: string;
  lineChannelSecret: string;
  isConfigured: boolean;
  lastTested: string | null;
}

// Conversation Document
export interface ConversationDocument {
  id: string;
  lineUserId: string;
  difyConversationId: string;
  startedAt: Timestamp;
  lastMessageAt: Timestamp;
  messageCount: number;
  status: 'active' | 'ended';
}

// Message Document
export interface MessageDocument {
  id: string;
  conversationId: string;
  lineUserId: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Timestamp;
  metadata: MessageMetadata;
}

// Message Metadata
export interface MessageMetadata {
  difyMessageId?: string;
  tokens?: number;
  promptTokens?: number;
  completionTokens?: number;
  latency?: number;
  errorMessage?: string;
}

// Log Document
export interface LogDocument {
  id: string;
  type: 'info' | 'error' | 'warning';
  service: 'line' | 'dify' | 'system';
  message: string;
  details?: any;
  timestamp: Timestamp;
  userId?: string;
}

// Stats Document
export interface StatsDocument {
  id: string; // date in YYYY-MM-DD format
  date: string;
  messagesReceived: number;
  messagesSent: number;
  activeUsers: number;
  avgResponseTime: number;
  errorCount: number;
  updatedAt: Timestamp;
}

// Input/Output Types for API
export interface CreateUserInput {
  email: string;
  displayName: string;
  role?: 'admin' | 'user';
}

export interface UpdateSettingsInput {
  difyApiKey?: string;
  lineAccessToken?: string;
  lineChannelSecret?: string;
}

export interface CreateConversationInput {
  lineUserId: string;
  difyConversationId: string;
}

export interface CreateMessageInput {
  conversationId: string;
  lineUserId: string;
  type: 'user' | 'bot';
  content: string;
  metadata?: MessageMetadata;
}

export interface CreateLogInput {
  type: 'info' | 'error' | 'warning';
  service: 'line' | 'dify' | 'system';
  message: string;
  details?: any;
  userId?: string;
}

export interface UpdateStatsInput {
  date: string;
  messagesReceived?: number;
  messagesSent?: number;
  activeUsers?: number;
  avgResponseTime?: number;
  errorCount?: number;
}

// Collection Names
export const COLLECTIONS = {
  USERS: 'users',
  SETTINGS: 'settings',
  CONVERSATIONS: 'conversations',
  MESSAGES: 'messages',
  LOGS: 'logs',
  STATS: 'stats',
} as const;

// Query Result Types
export interface PaginatedResult<T> {
  data: T[];
  total: number;
  hasMore: boolean;
  nextCursor?: string;
}

export interface ConversationWithMessages extends ConversationDocument {
  messages: MessageDocument[];
}

export interface StatsRange {
  startDate: string;
  endDate: string;
  data: StatsDocument[];
  summary: {
    totalMessagesReceived: number;
    totalMessagesSent: number;
    avgResponseTime: number;
    totalErrors: number;
    uniqueActiveUsers: number;
  };
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface StatsResponse {
  date: string;
  messagesReceived: number;
  messagesSent: number;
  activeUsers: number;
  avgResponseTime: number;
  errorCount: number;
  errorRate: number;
  uptime: number;
}

export interface LogsResponse {
  logs: LogDocument[];
  total: number;
  hasMore: boolean;
}

// Firebase Timestamp Utility Types
export type FirestoreTimestamp = Timestamp;

export interface TimestampFields {
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Ensure all documents have timestamps
export type WithTimestamps<T> = T & TimestampFields;
