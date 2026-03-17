function pad2(value: number): string {
  return value.toString().padStart(2, "0");
}

export function getCurrentTime(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = pad2(now.getMonth() + 1);
  const day = pad2(now.getDate());
  const hours = pad2(now.getHours());
  const minutes = pad2(now.getMinutes());
  const seconds = pad2(now.getSeconds());
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

const TOOL_NAME = "get_current_time";

export function executeTool(name: string): string {
  if (name === TOOL_NAME) return getCurrentTime();
  return `Неизвестный инструмент: ${name}`;
}
