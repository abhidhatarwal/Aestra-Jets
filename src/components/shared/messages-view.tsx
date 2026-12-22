"use client";

import { useState, useEffect, useCallback } from "react";
import { formatDateTime } from "@/lib/utils";
import { Send, MessageSquare } from "lucide-react";

interface Conversation {
  id: string;
  subject: string;
  last_message: string | null;
  last_message_at: string | null;
}

interface Message {
  id: string;
  sender_name: string;
  body: string;
  created_at: string;
}

export function MessagesView() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const loadConversations = useCallback(async () => {
    const res = await fetch("/api/messages");
    const data = await res.json();
    const list: Conversation[] = data.conversations || [];
    setConversations(list);
    if (!selectedId && list.length > 0) setSelectedId(list[0].id);
  }, [selectedId]);

  const loadMessages = useCallback(async (cid: string) => {
    const res = await fetch(`/api/messages?conversationId=${encodeURIComponent(cid)}`);
    const data = await res.json();
    setMessages(data.messages || []);
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    if (selectedId) loadMessages(selectedId);
  }, [selectedId, loadMessages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId || !draft.trim()) return;
    setSending(true);
    await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId: selectedId, body: draft.trim() }),
    });
    setDraft("");
    setSending(false);
    loadMessages(selectedId);
    loadConversations();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-ivory">Messages</h1>
        <p className="text-xs text-ivory-muted mt-1">
          Access-controlled threads linked to assignments and bookings.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[460px]">
        <div className="lg:col-span-4 aestra-card overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-border-subtle text-[10px] uppercase tracking-[0.2em] text-gold-metallic">
            Conversations
          </div>
          {conversations.length === 0 ? (
            <div className="p-6 text-center text-xs text-ivory-muted my-auto">
              <MessageSquare className="w-5 h-5 mx-auto mb-2 opacity-60 text-gold-metallic" />
              No conversations yet. Messages start when operators or crew discuss an assignment.
            </div>
          ) : (
            <div className="divide-y divide-border-subtle overflow-y-auto">
              {conversations.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full text-left p-4 hover:bg-forest-rich transition-colors ${
                    selectedId === c.id ? "bg-forest-rich border-l-2 border-gold-antique" : ""
                  }`}
                >
                  <p className="text-sm font-medium text-ivory truncate">{c.subject}</p>
                  <p className="text-xs text-ivory-muted truncate mt-1">{c.last_message || "No messages"}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-8 aestra-card flex flex-col">
          <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[420px]">
            {messages.length === 0 ? (
              <p className="text-xs text-ivory-subtle text-center py-12">
                Select a conversation to view messages.
              </p>
            ) : (
              messages.map((m) => (
                <div key={m.id} className="bg-forest-deep border border-border-subtle p-4 rounded-[2px]">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-medium text-gold-champagne">{m.sender_name}</span>
                    <span className="text-[10px] text-ivory-subtle tabular-nums">
                      {formatDateTime(m.created_at)}
                    </span>
                  </div>
                  <p className="text-sm text-ivory leading-relaxed">{m.body}</p>
                </div>
              ))
            )}
          </div>
          {selectedId && (
            <form onSubmit={handleSend} className="p-4 border-t border-border-subtle flex gap-3">
              <input
                className="aestra-input"
                placeholder="Write a message..."
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <button type="submit" disabled={sending} className="aestra-btn-primary !px-5 shrink-0">
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
