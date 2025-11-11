/**
 * Dify API Client
 * Dify API との通信を管理するクライアント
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
      conversation_id: request.conversationId,
      inputs: {},
    };

    const response = await this.chat(chatRequest);

    return {
      answer: response.answer,
      conversationId: response.conversation_id,
      messageId: response.message_id,
      metadata: {
        usage: {
          tokens: response.metadata.usage.total_tokens,
          promptTokens: response.metadata.usage.prompt_tokens,
          completionTokens: response.metadata.usage.completion_tokens,
        },
        latency: response.metadata.usage.latency,
      },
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

  /**
   * 会話履歴を取得
   */
  async getConversationMessages(
    conversationId: string,
    userId: string,
    limit: number = 20
  ) {
    const url = `${this.baseUrl}/messages?conversation_id=${conversationId}&user=${userId}&limit=${limit}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
      },
    });

    if (!response.ok) {
      const error: DifyErrorResponse = await response.json();
      throw new Error(`Dify API error: ${error.message}`);
    }

    return await response.json();
  }

  /**
   * 会話を削除
   */
  async deleteConversation(conversationId: string, userId: string) {
    const url = `${this.baseUrl}/conversations/${conversationId}`;

    const response = await fetch(url, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({ user: userId }),
    });

    if (!response.ok) {
      const error: DifyErrorResponse = await response.json();
      throw new Error(`Dify API error: ${error.message}`);
    }

    return await response.json();
  }

  /**
   * 接続テスト
   */
  async testConnection(): Promise<{ success: boolean; message: string; latency?: number }> {
    const startTime = Date.now();

    try {
      // テスト用の簡単なクエリを送信
      const response = await this.chat({
        query: 'こんにちは',
        user: 'test-user',
        response_mode: 'blocking',
        inputs: {},
      });

      const latency = Date.now() - startTime;

      if (response.answer) {
        return {
          success: true,
          message: 'Dify API connection successful',
          latency,
        };
      }

      return {
        success: false,
        message: 'Unexpected response from Dify API',
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Failed to connect to Dify API',
      };
    }
  }
}

/**
 * Dify Client のインスタンスを作成
 */
export function createDifyClient(apiKey: string): DifyClient {
  return new DifyClient({ apiKey });
}
