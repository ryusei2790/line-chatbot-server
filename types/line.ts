/**
 * LINE Messaging API Type Definitions
 */

// Webhook Event Types
export type LineWebhookEvent =
  | LineMessageEvent
  | LineFollowEvent
  | LineUnfollowEvent
  | LineJoinEvent
  | LineLeaveEvent
  | LinePostbackEvent;

// Message Event
export interface LineMessageEvent {
  type: 'message';
  message: LineMessage;
  timestamp: number;
  source: LineEventSource;
  replyToken: string;
  mode: 'active' | 'standby';
}

// Follow Event (ユーザーがボットを友だち追加)
export interface LineFollowEvent {
  type: 'follow';
  timestamp: number;
  source: LineEventSource;
  replyToken: string;
  mode: 'active' | 'standby';
}

// Unfollow Event (ユーザーがボットをブロック)
export interface LineUnfollowEvent {
  type: 'unfollow';
  timestamp: number;
  source: LineEventSource;
  mode: 'active' | 'standby';
}

// Join Event (ボットがグループまたはトークルームに参加)
export interface LineJoinEvent {
  type: 'join';
  timestamp: number;
  source: LineEventSource;
  replyToken: string;
  mode: 'active' | 'standby';
}

// Leave Event (ボットがグループまたはトークルームから退出)
export interface LineLeaveEvent {
  type: 'leave';
  timestamp: number;
  source: LineEventSource;
  mode: 'active' | 'standby';
}

// Postback Event
export interface LinePostbackEvent {
  type: 'postback';
  timestamp: number;
  source: LineEventSource;
  replyToken: string;
  postback: {
    data: string;
    params?: any;
  };
  mode: 'active' | 'standby';
}

// Event Source
export interface LineEventSource {
  type: 'user' | 'group' | 'room';
  userId?: string;
  groupId?: string;
  roomId?: string;
}

// Message Types
export type LineMessage =
  | LineTextMessage
  | LineImageMessage
  | LineStickerMessage
  | LineVideoMessage
  | LineAudioMessage
  | LineLocationMessage
  | LineFileMessage;

// Text Message
export interface LineTextMessage {
  type: 'text';
  id: string;
  text: string;
  emojis?: LineEmoji[];
  mention?: LineMention;
}

// Image Message
export interface LineImageMessage {
  type: 'image';
  id: string;
  contentProvider: LineContentProvider;
  imageSet?: {
    id: string;
    index: number;
    total: number;
  };
}

// Sticker Message
export interface LineStickerMessage {
  type: 'sticker';
  id: string;
  packageId: string;
  stickerId: string;
  stickerResourceType: 'STATIC' | 'ANIMATION' | 'SOUND' | 'ANIMATION_SOUND' | 'POPUP' | 'POPUP_SOUND' | 'CUSTOM' | 'MESSAGE';
  keywords?: string[];
}

// Video Message
export interface LineVideoMessage {
  type: 'video';
  id: string;
  duration: number;
  contentProvider: LineContentProvider;
}

// Audio Message
export interface LineAudioMessage {
  type: 'audio';
  id: string;
  duration: number;
  contentProvider: LineContentProvider;
}

// Location Message
export interface LineLocationMessage {
  type: 'location';
  id: string;
  title: string;
  address: string;
  latitude: number;
  longitude: number;
}

// File Message
export interface LineFileMessage {
  type: 'file';
  id: string;
  fileName: string;
  fileSize: number;
}

// Content Provider
export interface LineContentProvider {
  type: 'line' | 'external';
  originalContentUrl?: string;
  previewImageUrl?: string;
}

// Emoji
export interface LineEmoji {
  index: number;
  length: number;
  productId: string;
  emojiId: string;
}

// Mention
export interface LineMention {
  mentionees: Array<{
    index: number;
    length: number;
    userId: string;
  }>;
}

// Webhook Request Body
export interface LineWebhookRequestBody {
  destination: string;
  events: LineWebhookEvent[];
}

// Reply Message Request
export interface LineReplyRequest {
  replyToken: string;
  messages: LineSendMessage[];
  notificationDisabled?: boolean;
}

// Push Message Request
export interface LinePushRequest {
  to: string;
  messages: LineSendMessage[];
  notificationDisabled?: boolean;
}

// Send Message Types
export type LineSendMessage =
  | LineSendTextMessage
  | LineSendStickerMessage
  | LineSendImageMessage
  | LineSendTemplateMessage;

// Send Text Message
export interface LineSendTextMessage {
  type: 'text';
  text: string;
  emojis?: LineEmoji[];
}

// Send Sticker Message
export interface LineSendStickerMessage {
  type: 'sticker';
  packageId: string;
  stickerId: string;
}

// Send Image Message
export interface LineSendImageMessage {
  type: 'image';
  originalContentUrl: string;
  previewImageUrl: string;
}

// Send Template Message
export interface LineSendTemplateMessage {
  type: 'template';
  altText: string;
  template: LineTemplate;
}

// Template Types
export type LineTemplate = LineButtonsTemplate | LineConfirmTemplate | LineCarouselTemplate;

// Buttons Template
export interface LineButtonsTemplate {
  type: 'buttons';
  thumbnailImageUrl?: string;
  imageAspectRatio?: 'rectangle' | 'square';
  imageSize?: 'cover' | 'contain';
  imageBackgroundColor?: string;
  title?: string;
  text: string;
  defaultAction?: LineAction;
  actions: LineAction[];
}

// Confirm Template
export interface LineConfirmTemplate {
  type: 'confirm';
  text: string;
  actions: LineAction[];
}

// Carousel Template
export interface LineCarouselTemplate {
  type: 'carousel';
  columns: LineCarouselColumn[];
  imageAspectRatio?: 'rectangle' | 'square';
  imageSize?: 'cover' | 'contain';
}

// Carousel Column
export interface LineCarouselColumn {
  thumbnailImageUrl?: string;
  imageBackgroundColor?: string;
  title?: string;
  text: string;
  defaultAction?: LineAction;
  actions: LineAction[];
}

// Action Types
export type LineAction = LineMessageAction | LinePostbackAction | LineUriAction;

// Message Action
export interface LineMessageAction {
  type: 'message';
  label: string;
  text: string;
}

// Postback Action
export interface LinePostbackAction {
  type: 'postback';
  label: string;
  data: string;
  displayText?: string;
}

// URI Action
export interface LineUriAction {
  type: 'uri';
  label: string;
  uri: string;
}

// API Error Response
export interface LineApiError {
  message: string;
  details?: Array<{
    message: string;
    property: string;
  }>;
}
