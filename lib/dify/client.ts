/**
 * Dify API Client (Minimal)
 */

import {
  DifyClientOptions,
  DifySimpleChatRequest,
  DifySimpleChatResponse,
  DifyChatRequest,
  DifyChatResponse,
  DifyErrorResponse,
} from '@/types/dify';

export class DifyClient {
  private apiKey: string;
  private baseUrl: string;
  private timeout: number;

  constructor(options: DifyClientOptions) {
    this.apiKey = options.apiKey;
    this.baseUrl = options.baseUrl || 'https://api.dify.ai/v1';
    this.timeout = options.timeout || 30000;
  }

  /**
   * チャットメッセージを送信（シンプル版）
   */
  async sendMessage(
    request: DifySimpleChatRequest
  ): Promise<DifySimpleChatResponse> {
    const chatRequest: DifyChatRequest = {
      query: request.message,
      user: request.userId,
      response_mode: 'blocking',
      inputs: request.inputs ?? {},
    };

    const response = await this.chat(chatRequest);

    return {
      answer: response.answer,
      conversationId: response.conversation_id,
      messageId: response.message_id,
    };
  }

  /**
   * チャットメッセージを送信（詳細版）
   */
  async chat(request: DifyChatRequest): Promise<DifyChatResponse> {
    const url = `${this.baseUrl}/chat-messages`;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(request),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const error: DifyErrorResponse = await response.json();
        throw new Error(
          `Dify API error: ${error.message} (${error.code || response.status})`
        );
      }

      const data: DifyChatResponse = await response.json();
      return data;
    } catch (error: any) {
      if (error.name === 'AbortError') {
        throw new Error('Dify API request timeout');
      }
      throw error;
    }
  }
}

/**
 * Dify Client のインスタンスを作成
 */
export function createDifyClient(apiKey: string, baseUrl?: string): DifyClient {
  return new DifyClient({ apiKey, baseUrl });
}
