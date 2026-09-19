const API_BASE = "https://api.telegram.org";

export function parseStartToken(text: string): string | null {
  const match = text.match(/^\/start\s+(\S+)$/);
  return match ? match[1] : null;
}

export interface TelegramButton {
  text: string;
  callback_data: string;
}

export async function sendTelegramMessage(
  chatId: string,
  text: string,
  buttons?: TelegramButton[]
): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN is not set");

  await fetch(`${API_BASE}/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      reply_markup: buttons ? { inline_keyboard: [buttons] } : undefined,
    }),
  });
}
