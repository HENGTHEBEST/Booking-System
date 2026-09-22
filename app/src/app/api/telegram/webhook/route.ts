import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { parseStartToken, sendTelegramMessage } from "@/lib/notifications/telegram";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const message = body.message;
  if (!message?.text || !message.chat?.id) {
    return NextResponse.json({ ok: true });
  }

  const token = parseStartToken(message.text);
  if (!token) return NextResponse.json({ ok: true });

  const supabase = createAdminClient();
  const { data: staff } = await supabase
    .from("staff")
    .update({ telegram_chat_id: String(message.chat.id) })
    .eq("telegram_invite_token", token)
    .select()
    .maybeSingle();

  if (staff) {
    await sendTelegramMessage(String(message.chat.id), `You're linked! You'll get booking alerts here.`);
  }

  return NextResponse.json({ ok: true });
}
