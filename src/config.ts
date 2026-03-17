export const CLAUDE_MODEL = "claude-3-5-sonnet-latest";
export const GPT_MODEL = "gpt-4o-mini";
export const MAX_HISTORY_MESSAGES = 20;

export const SYSTEM_PROMPT = `
Ты терминальный чат-бот на русском языке.
Если пользователь спрашивает текущее время, дату или "который час", обязательно используй инструмент get_current_time.
Отвечай понятно, вежливо и по существу.
`;
