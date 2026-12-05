import { NextRequest, NextResponse } from "next/server";
import { readStore, writeStore } from "@/lib/store";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const store = readStore();
  const now = new Date().toISOString();

  if (body.action === "send_message") {
    const { chatId, senderId = "maya", text } = body;
    const chat = store.chats.find((c) => c.id === chatId);
    if (!chat) {
      return NextResponse.json({ error: "Chat not found" }, { status: 404 });
    }
    if (!text || !String(text).trim()) {
      return NextResponse.json({ error: "Message is empty" }, { status: 400 });
    }
    chat.messages.push({
      id: `m_${Date.now()}`,
      senderId,
      text: String(text).trim(),
      createdAt: now,
      kind: "text",
    });
    chat.updatedAt = now;
    writeStore(store);
    return NextResponse.json({ chat });
  }

  if (body.action === "start_thread") {
    const {
      senderId = "maya",
      recipientId,
      goalId,
      goalTitle,
      initialMessage,
    } = body;

    let chat = store.chats.find(
      (c) =>
        c.goalId === goalId &&
        c.participantIds.includes(senderId) &&
        c.participantIds.includes(recipientId)
    );

    if (!chat) {
      chat = {
        id: `chat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        goalId,
        goalTitle,
        participantIds: [senderId, recipientId],
        messages: initialMessage
          ? [
              {
                id: `m_${Date.now()}`,
                senderId,
                text: initialMessage,
                createdAt: now,
                kind: "nudge",
              },
            ]
          : [],
        updatedAt: now,
      };
      store.chats.unshift(chat);
      writeStore(store);
    }

    return NextResponse.json({ chat });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
