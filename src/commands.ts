import { CLAUDE_MODEL, GPT_MODEL, MAX_HISTORY_MESSAGES } from "./config.js";
import type { ChatMessage } from "./providers/types.js";

export type Provider = "claude" | "gpt";

export const HELP_TEXT = `
Команды:
  /help     - показать подсказку
  /model    - показать текущую модель
  /model claude  - переключить на Claude
  /model gpt     - переключить на GPT
  /clear    - очистить историю диалога
  /history  - показать размер истории
  exit      - завершить
`;

export function printHelp(): void {
  console.log(HELP_TEXT);
}

export function getModelName(provider: Provider): string {
  return provider === "claude" ? CLAUDE_MODEL : GPT_MODEL;
}

export interface CommandResult {
  handled: boolean;
  shouldExit?: boolean;
}

export function handleCommand(
  input: string,
  history: ChatMessage[],
  currentProvider: Provider,
  hasClaude: boolean,
  hasOpenAI: boolean
): { result: CommandResult; newProvider?: Provider } {
  const lower = input.toLowerCase();

  if (lower === "exit") {
    console.log("Завершение работы. До встречи!");
    return { result: { handled: true, shouldExit: true } };
  }

  if (input === "/help") {
    printHelp();
    return { result: { handled: true } };
  }

  if (input === "/model") {
    console.log(`\nБот: Текущая модель: ${getModelName(currentProvider)} (${currentProvider})`);
    console.log("Доступные: /model claude, /model gpt\n");
    return { result: { handled: true } };
  }

  if (input.startsWith("/model ")) {
    const arg = input.slice(7).trim().toLowerCase();
    if (arg === "claude") {
      if (!hasClaude) {
        console.error("Бот: Ошибка: ANTHROPIC_API_KEY не задан.");
        return { result: { handled: true } };
      }
      console.log(`Бот: Переключено на Claude (${CLAUDE_MODEL}).`);
      return { result: { handled: true }, newProvider: "claude" };
    }
    if (arg === "gpt") {
      if (!hasOpenAI) {
        console.error("Бот: Ошибка: OPENAI_API_KEY не задан.");
        return { result: { handled: true } };
      }
      console.log(`Бот: Переключено на GPT (${GPT_MODEL}).`);
      return { result: { handled: true }, newProvider: "gpt" };
    }
    console.error("Бот: Неизвестная модель. Используйте: claude или gpt");
    return { result: { handled: true } };
  }

  if (input === "/clear") {
    history.length = 0;
    console.log("Бот: История диалога очищена.");
    return { result: { handled: true } };
  }

  if (input === "/history") {
    console.log(`Бот: В истории сейчас ${history.length} сообщений.`);
    return { result: { handled: true } };
  }

  return { result: { handled: false } };
}

export function trimHistory(history: ChatMessage[]): void {
  if (history.length > MAX_HISTORY_MESSAGES) {
    history.splice(0, history.length - MAX_HISTORY_MESSAGES);
  }
}
