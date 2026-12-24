import axios from 'axios';

/**
 * Security note:
 * The original iOS Swift file (Chatbot.swift) called OpenRouter directly with a hardcoded API key.
 * For security, private API keys MUST NEVER be placed in frontend code or committed to client bundles.
 *
 * If you configure a server-side proxy endpoint (e.g., /api/ai_meal_chat.php) via VITE_AI_PROXY_URL,
 * this service will forward requests to that endpoint without exposing any secrets.
 */
const AI_PROXY_URL = ((import.meta.env.VITE_AI_PROXY_URL as string | undefined) || '').trim();

export interface AIMealResponse {
  reply: string;
  configured: boolean;
}

export const aiMealService = {
  isProxyConfigured(): boolean {
    return AI_PROXY_URL.length > 0;
  },

  async sendMessage(message: string): Promise<AIMealResponse> {
    if (!AI_PROXY_URL) {
      throw new Error(
        'AI proxy endpoint is not configured yet. To keep your API key secure, move the OpenRouter key from the iOS app to a backend endpoint and set VITE_AI_PROXY_URL in your .env file.'
      );
    }

    const { data } = await axios.post<{ reply?: string; message?: string; choices?: Array<{ message?: { content?: string } }> }>(
      AI_PROXY_URL,
      { message },
      { timeout: 30000 }
    );

    const reply =
      data.reply ||
      data.message ||
      data.choices?.[0]?.message?.content;

    if (!reply) {
      throw new Error('No response was returned from the AI assistant endpoint.');
    }

    return { reply, configured: true };
  },
};
