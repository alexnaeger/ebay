import { env } from "../config/env.js";

export interface ChatMessage {
  role: "system" | "user";
  content: string;
}

interface ChatCompletionResponse {
  choices?: Array<{ message?: { content?: string } }>;
}

/**
 * Ruft einen OpenAI-kompatiblen Chat-Completions-Endpunkt auf und erzwingt
 * eine JSON-Antwort (`response_format: json_object`). Funktioniert mit
 * OpenAI direkt sowie mit jedem anderen Anbieter, der dieselbe REST-Form
 * spricht (z.B. Azure OpenAI, OpenRouter, lokale Modelle via Proxy).
 */
export async function callChatCompletionJson(
  messages: ChatMessage[],
): Promise<string> {
  if (!env.LLM_API_KEY) {
    throw new Error("LLM_API_KEY ist nicht gesetzt.");
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), env.LLM_TIMEOUT_MS);

  try {
    const response = await fetch(`${env.LLM_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.LLM_API_KEY}`,
      },
      body: JSON.stringify({
        model: env.LLM_MODEL,
        messages,
        temperature: 0.2,
        response_format: { type: "json_object" },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      throw new Error(
        `LLM-Anfrage fehlgeschlagen (${response.status} ${response.statusText}): ${errorText}`,
      );
    }

    const data = (await response.json()) as ChatCompletionResponse;
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("LLM-Antwort enthielt keinen Inhalt (choices[0].message.content fehlt).");
    }

    return content;
  } finally {
    clearTimeout(timeoutId);
  }
}
