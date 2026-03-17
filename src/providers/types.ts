export type ChatMessage = { role: "user" | "assistant"; content: string };

export interface Provider {
  run(history: ChatMessage[]): Promise<string>;
}
