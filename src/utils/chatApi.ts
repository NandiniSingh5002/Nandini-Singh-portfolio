export interface ChatApiMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatApiSource {
  id: string;
  title: string;
  source: string;
  score: number;
  snippet: string;
}

export interface ChatApiResult {
  reply: string;
  sources: ChatApiSource[];
}

const CHAT_API_URL = import.meta.env.VITE_CHAT_API_URL || "/api/chat";

function parseJsonSafely(text: string) {
  if (!text.trim()) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function sendChatRequest(messages: ChatApiMessage[]): Promise<ChatApiResult> {
  const response = await fetch(CHAT_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ messages }),
  });

  const rawBody = await response.text();
  const data = parseJsonSafely(rawBody);

  if (!response.ok) {
    const message =
      data?.details ||
      data?.error ||
      (rawBody.trim() ? rawBody.trim() : `Chat request failed with status ${response.status}`);

    throw new Error(message);
  }

  if (!data || typeof data.reply !== "string" || !data.reply.trim()) {
    throw new Error("Chat service returned an invalid response.");
  }

  return {
    reply: data.reply,
    sources: Array.isArray(data.sources) ? data.sources : [],
  };
}
