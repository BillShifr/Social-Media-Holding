import Anthropic from "@anthropic-ai/sdk";
import type { MessageParam, TextBlock, ToolUseBlock } from "@anthropic-ai/sdk/resources/messages";
import { CLAUDE_MODEL, SYSTEM_PROMPT } from "../config.js";
import { executeTool } from "../tools.js";
import type { ChatMessage } from "./types.js";

const TOOLS: Anthropic.Messages.Tool[] = [
  {
    name: "get_current_time",
    description: "Возвращает текущую локальную дату и время в формате YYYY-MM-DD HH:mm:ss",
    input_schema: { type: "object", properties: {}, additionalProperties: false }
  }
];

function toMessages(history: ChatMessage[]): MessageParam[] {
  return history.map((m) => ({ role: m.role, content: m.content }));
}

function extractText(blocks: Array<TextBlock | ToolUseBlock>): string {
  const parts = blocks
    .filter((block): block is TextBlock => block.type === "text")
    .map((block) => block.text.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts.join("\n") : "(пустой ответ)";
}

export function createClaudeProvider(client: Anthropic) {
  return {
    async run(history: ChatMessage[]): Promise<string> {
      const messages: MessageParam[] = toMessages(history);

      while (true) {
        const response = await client.messages.create({
          model: CLAUDE_MODEL,
          max_tokens: 900,
          system: SYSTEM_PROMPT,
          tools: TOOLS,
          messages
        });

        const toolUses = response.content.filter(
          (block): block is ToolUseBlock => block.type === "tool_use"
        );

        if (toolUses.length === 0) {
          return extractText(response.content as Array<TextBlock | ToolUseBlock>);
        }

        messages.push({ role: "assistant", content: response.content });
        messages.push({
          role: "user",
          content: toolUses.map((t) => ({
            type: "tool_result" as const,
            tool_use_id: t.id,
            content: executeTool(t.name)
          }))
        });
      }
    }
  };
}
