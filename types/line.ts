/**
 * LINE Messaging API Type Definitions (Minimal)
 */

// Webhook Request Body
export interface LineWebhookRequestBody {
  destination: string;
  events: LineWebhookEvent[];
}

// Webhook Event Types (Simplified)
export type LineWebhookEvent =
  | LineMessageEvent
  | LineFollowEvent
  | LineUnfollowEvent;

// Message Event
export interface LineMessageEvent {
  type: 'message';
  message: LineMessage;
  timestamp: number;
  source: LineEventSource;
  replyToken: string;
}

// Follow Event
export interface LineFollowEvent {
  type: 'follow';
  timestamp: number;
  source: LineEventSource;
  replyToken: string;
}

// Unfollow Event
export interface LineUnfollowEvent {
  type: 'unfollow';
  timestamp: number;
  source: LineEventSource;
}

// Event Source
export interface LineEventSource {
  type: 'user' | 'group' | 'room';
  userId?: string;
}

// Message Types (Text Only)
export type LineMessage = LineTextMessage;

// Text Message
export interface LineTextMessage {
  type: 'text';
  id: string;
  text: string;
}

// Reply Message Request
export interface LineReplyRequest {
  replyToken: string;
  messages: LineSendMessage[];
}

// Send Message Types (Text Only)
export type LineSendMessage = LineSendTextMessage;

// Send Text Message
export interface LineSendTextMessage {
  type: 'text';
  text: string;
}

// API Error Response
export interface LineApiError {
  message: string;
  details?: Array<{
    message: string;
    property: string;
  }>;
}
