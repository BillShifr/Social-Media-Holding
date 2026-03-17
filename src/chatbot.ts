import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { createClaudeProvider, createOpenAIProvider, type ChatMessage } from "./providers/index.js";
import { handleCommand, printHelp, getModelName, trimHistory, type Provider } from "./commands.js";

async function main(): Promise<void> {
  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (!anthropicKey && !openaiKey) {
    console.error("Ошибка: задайте хотя бы одну переменную: ANTHROPIC_API_KEY или OPENAI_API_KEY.");
    process.exit(1);
  }

  const anthropicClient = anthropicKey ? new Anthropic({ apiKey: anthropicKey }) : null;
  const openaiClient = openaiKey ? new OpenAI({ apiKey: openaiKey }) : null;

  const claudeProvider = anthropicClient ? createClaudeProvider(anthropicClient) : null;
  const openaiProvider = openaiClient ? createOpenAIProvider(openaiClient) : null;

  // по умолчанию используем оpenAI - если ключ доступен
  let currentProvider: Provider = openaiKey ? "gpt" : "claude";
  const history: ChatMessage[] = [];

  const rl = readline.createInterface({ input, output });

  console.log("=== Терминальный чат-бот (Claude / GPT) ===");
  console.log(`Текущая модель: ${getModelName(currentProvider)}`);
  console.log("Введите сообщение и нажмите Enter.");
  console.log('Для выхода введите "exit".');
  printHelp();

  try {
    while (true) {
      const userInput = (await rl.question("Вы: ")).trim();
      if (!userInput) continue;

      const { result, newProvider } = handleCommand(
        userInput,
        history,
        currentProvider,
        !!anthropicClient,
        !!openaiClient
      );

      if (newProvider !== undefined) currentProvider = newProvider;
      if (result.shouldExit) break;
      if (result.handled) continue;

      try {
        history.push({ role: "user", content: userInput });
        trimHistory(history);

        const provider = currentProvider === "claude" ? claudeProvider : openaiProvider;

        if (!provider) {
          const errMsg = "Выбранный провайдер недоступен (нет API-ключа).";
          console.error(`Бот: ${errMsg}`);
          history.push({ role: "assistant", content: `Ошибка: ${errMsg}` });
          continue;
        }

        const answer = await provider.run(history);
        history.push({ role: "assistant", content: answer });
        console.log(`Бот: ${answer}`);
      } catch (error) {
        const msg = error instanceof Error ? error.message : "неизвестная ошибка";
        console.error(`Ошибка бота: ${msg}`);
        history.push({ role: "assistant", content: `Ошибка: ${msg}` });
      }
    }
  } finally {
    rl.close();
  }
}

main().catch((error) => {
  console.error(
    `Критическая ошибка: ${error instanceof Error ? error.message : "неизвестная ошибка"}`
  );
  process.exit(1);
});
