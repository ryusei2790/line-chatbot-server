/**
 * Dify API Type Definitions
 */

// Chat Message Request
export interface DifyChatRequest {
  query: string;
  inputs?: Record<string, any>;
  response_mode: 'streaming' | 'blocking';
  user: string;
  conversation_id?: string;
  files?: DifyFile[];
}

// Chat Message Response (Blocking Mode)
export interface DifyChatResponse {
  event: 'message' | 'message_end';
  message_id: string;
  conversation_id: string;
  mode: 'chat';
  answer: string;
  metadata: DifyMetadata;
  created_at: number;
}

// Chat Message Response (Streaming Mode)
export interface DifyChatStreamResponse {
  event: 'message' | 'agent_message' | 'message_file' | 'message_end' | 'tts_message' | 'tts_message_end' | 'error';
  message_id?: string;
  conversation_id: string;
  answer?: string;
  created_at?: number;
  metadata?: DifyMetadata;
}

// File Upload
export interface DifyFile {
  type: 'image' | 'document';
  transfer_method: 'remote_url' | 'local_file';
  url?: string;
  upload_file_id?: string;
}

// Metadata
export interface DifyMetadata {
  usage: DifyUsage;
  retriever_resources?: DifyRetrieverResource[];
}

// Token Usage
export interface DifyUsage {
  prompt_tokens: number;
  prompt_unit_price: string;
  prompt_price_unit: string;
  prompt_price: string;
  completion_tokens: number;
  completion_unit_price: string;
  completion_price_unit: string;
  completion_price: string;
  total_tokens: number;
  total_price: string;
  currency: string;
  latency: number;
}

// Retriever Resource
export interface DifyRetrieverResource {
  position: number;
  dataset_id: string;
  dataset_name: string;
  document_id: string;
  document_name: string;
  segment_id: string;
  score: number;
  content: string;
}

// Get Conversation Messages Request
export interface DifyGetConversationMessagesRequest {
  conversation_id: string;
  user: string;
  first_id?: string;
  limit?: number;
}

// Get Conversation Messages Response
export interface DifyGetConversationMessagesResponse {
  limit: number;
  has_more: boolean;
  data: DifyConversationMessage[];
}

// Conversation Message
export interface DifyConversationMessage {
  id: string;
  conversation_id: string;
  inputs: Record<string, any>;
  query: string;
  answer: string;
  message_files: DifyMessageFile[];
  feedback: DifyFeedback | null;
  retriever_resources: DifyRetrieverResource[];
  created_at: number;
}

// Message File
export interface DifyMessageFile {
  id: string;
  type: string;
  url: string;
  belongs_to: 'user' | 'assistant';
}

// Feedback
export interface DifyFeedback {
  rating: 'like' | 'dislike' | null;
}

// Get Conversations Request
export interface DifyGetConversationsRequest {
  user: string;
  last_id?: string;
  limit?: number;
  pinned?: boolean;
}

// Get Conversations Response
export interface DifyGetConversationsResponse {
  limit: number;
  has_more: boolean;
  data: DifyConversation[];
}

// Conversation
export interface DifyConversation {
  id: string;
  name: string;
  inputs: Record<string, any>;
  status: string;
  introduction: string;
  created_at: number;
  updated_at: number;
}

// Delete Conversation Request
export interface DifyDeleteConversationRequest {
  conversation_id: string;
  user: string;
}

// Rename Conversation Request
export interface DifyRenameConversationRequest {
  conversation_id: string;
  name: string;
  user: string;
  auto_generate?: boolean;
}

// Message Feedback Request
export interface DifyMessageFeedbackRequest {
  message_id: string;
  rating: 'like' | 'dislike' | null;
  user: string;
}

// Get Application Parameters
export interface DifyGetAppParametersResponse {
  user_input_form: DifyUserInputForm[];
  file_upload: DifyFileUploadConfig;
  system_parameters: DifySystemParameters;
}

// User Input Form
export interface DifyUserInputForm {
  'text-input' | 'paragraph' | 'select' | 'number': {
    label: string;
    variable: string;
    required: boolean;
    max_length?: number;
    default?: string;
    options?: string[];
    hint?: string;
  };
}

// File Upload Config
export interface DifyFileUploadConfig {
  image: {
    enabled: boolean;
    number_limits: number;
    transfer_methods: Array<'remote_url' | 'local_file'>;
  };
}

// System Parameters
export interface DifySystemParameters {
  image_file_size_limit: string;
  audio_file_size_limit?: string;
  video_file_size_limit?: string;
  file_size_limit?: string;
  file_upload_limit?: number;
}

// Error Response
export interface DifyErrorResponse {
  code: string;
  message: string;
  status: number;
}

// API Configuration
export interface DifyApiConfig {
  apiKey: string;
  baseUrl?: string;
}

// Custom Types for Internal Use
export interface DifyClientOptions {
  apiKey: string;
  baseUrl?: string;
  timeout?: number;
}

export interface DifySimpleChatRequest {
  message: string;
  userId: string;
  conversationId?: string;
}

export interface DifySimpleChatResponse {
  answer: string;
  conversationId: string;
  messageId: string;
  metadata: {
    usage: {
      tokens: number;
      promptTokens?: number;
      completionTokens?: number;
    };
    latency?: number;
  };
}
