import axios from 'axios';

const OPENROUTER_API_KEY = (import.meta.env.VITE_OPENROUTER_API_KEY || '').trim();
const OPENROUTER_MODEL = (import.meta.env.VITE_OPENROUTER_MODEL || 'openai/gpt-4o-mini').trim();

// Exact system prompt from iOS `Employee/chatbot/openRouter.swift`
const SYSTEM_PROMPT = `You are WorkHive Assistant, an in-app AI helper for employees.

HELP WITH:
- Tasks & reminders
- Daily report updates
- Leave process
- App navigation
- Productivity tips

RULES:
- No medical or legal advice
- No data modification
- Be short and professional

STYLE:
- Friendly office assistant
- Clear steps
- Simple English`;

export function isAiConfigured(): boolean {
  return OPENROUTER_API_KEY.length > 0;
}

export async function sendAssistantMessage(
  userText: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }> = []
): Promise<string> {
  if (!isAiConfigured()) {
    throw new Error(
      'AI Assistant is not configured. Set VITE_OPENROUTER_API_KEY in web-app/.env (for production, proxy this request through your PHP backend so no key is exposed to browsers).'
    );
  }

  const response = await axios.post<{
    choices?: Array<{ message?: { content?: string } }>;
  }>(
    'https://openrouter.ai/api/v1/chat/completions',
    {
      model: OPENROUTER_MODEL,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...history.slice(-8),
        { role: 'user', content: userText },
      ],
    },
    {
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    }
  );

  return response.data?.choices?.[0]?.message?.content?.trim() || 'No response received.';
}
