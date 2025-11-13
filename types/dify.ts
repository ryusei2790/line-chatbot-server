/**
 * Dify API Type Definitions (Minimal)
 */

// Client Options
export interface DifyClientOptions {
  apiKey: string;
  baseUrl?: string;
  timeout?: number;
}

// Simple Chat Request
export interface DifySimpleChatRequest {
  message: string;
  userId: string;
  inputs?: Record<string, any>;
}

// Simple Chat Response
export interface DifySimpleChatResponse {
  answer: string;
  conversationId: string;
  messageId: string;
}

// Chat Message Request (Full)
export interface DifyChatRequest {
  query: string;
  response_mode: 'blocking';
  user: string;
  inputs?: Record<string, any>;
}

// Chat Message Response (Blocking Mode)
export interface DifyChatResponse {
  event: 'message' | 'message_end';
  message_id: string;
  conversation_id: string;
  answer: string;
  metadata?: {
    usage?: {
      total_tokens?: number;
    };
  };
  created_at: number;
}

// Error Response
export interface DifyErrorResponse {
  code: string;
  message: string;
  status: number;
}
