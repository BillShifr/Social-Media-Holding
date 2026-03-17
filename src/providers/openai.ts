import OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";
import { GPT_MODEL, SYSTEM_PROMPT } from "../config.js";
import { executeTool } from "../tools.js";
import type { ChatMessage } from "./types.js";

const TOOLS: OpenAI.Chat.Completions.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "get_current_time",
      description: "Возвращает текущую локальную дату и время в формате YYYY-MM-DD HH:mm:ss",
      parameters: { type: "object", properties: {}, additionalProperties: false }
    }
  }
];

function toMessages(history: ChatMessage[]): ChatCompletionMessageParam[] {
  return [
    { role: "system", content: SYSTEM_PROMPT },
    ...history.map((m) => ({ role: m.role, content: m.content }))
  ] as ChatCompletionMessageParam[];
}

export function createOpenAIProvider(client: OpenAI) {
  return {
    async run(history: ChatMessage[]): Promise<string> {
      const messages: ChatCompletionMessageParam[] = toMessages(history);

      const first = await client.chat.completions.create({
        model: GPT_MODEL,
        messages,
        tools: TOOLS,
        tool_choice: "auto"
      });

      const msg = first.choices[0]?.message;
      if (!msg) return "Нет ответа от модели.";

      const toolCalls = msg.tool_calls ?? [];
      if (toolCalls.length === 0) return msg.content ?? "(пустой ответ)";

      messages.push(msg);
      for (const tc of toolCalls) {
        if (tc.type !== "function") continue;
        messages.push({
          role: "tool",
          tool_call_id: tc.id,
          content: executeTool(tc.function.name)
        });
      }

      const second = await client.chat.completions.create({
        model: GPT_MODEL,
        messages
      });

      return second.choices[0]?.message?.content ?? "(пустой ответ)";
    }
  };
}
