"use client";

import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { formatDateTime } from "@/lib/utils";
import {
  Users,
  Send,
  Search,
  RefreshCw,
  ArrowLeft,
  Megaphone,
  ShieldAlert,
  Award,
  User as UserIcon,
} from "lucide-react";
import { MemberProfileModal } from "@/components/admin/member-profile-modal";

interface DirectoryMember {
  id: string;
  fullName: string;
  email: string;
  title: string;
  department: string;
  isAdvisor: boolean;
  level: number;
}

interface DmConversation {
  id: string;
  otherUserId: string;
  updatedAt: string;
  unreadCount: number;
  lastMessage: { body: string; createdAt: string; senderId: string } | null;
}

interface GroupInfo {
  id: string;
  name: string;
  memberCount: number;
  unreadCount: number;
  lastMessage: { body: string; createdAt: string; senderId: string } | null;
}

interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderTitle: string;
  senderDepartment: string;
  isAdvisor: boolean;
  isOfficial: boolean;
  isMine: boolean;
  body: string;
  createdAt: string;
}

function getInitials(name: string): string {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AJ";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function MessagesWorkspace() {
  const searchParams = useSearchParams();
  const initialConvParam = searchParams.get("c");

  const [group, setGroup] = useState<GroupInfo | null>(null);
  const [directory, setDirectory] = useState<DirectoryMember[]>([]);
  const [dms, setDms] = useState<DmConversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(initialConvParam);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState("");
  const [mobileShowChat, setMobileShowChat] = useState(Boolean(initialConvParam));
  const [profileUserId, setProfileUserId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const load = useCallback(async (convId?: string | null, silent = false) => {
    try {
      const qs = convId ? `?conversationId=${encodeURIComponent(convId)}` : "";
      const res = await fetch(`/api/admin/messages${qs}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        if (!silent) setErr(data.error || "Unable to load messages.");
        return;
      }
      setGroup(data.group);
      setDirectory(data.directory || []);
      setDms(data.dmConversations || []);
      setActiveConvId(data.activeConversationId);
      setMessages(data.messages || []);
      setErr("");
    } catch {
      if (!silent) setErr("Unable to reach messaging service.");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(initialConvParam);
  }, [initialConvParam, load]);

  // Light auto-refresh every 15s while tab is visible
  useEffect(() => {
    if (!activeConvId) return;
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        load(activeConvId, true);
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [activeConvId, load]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, activeConvId]);

  async function selectGroup() {
    if (!group) return;
    setMobileShowChat(true);
    setActiveConvId(group.id);
    await load(group.id, true);
  }

  async function openDirectChat(target: DirectoryMember) {
    setErr("");
    setMobileShowChat(true);
    const existing = dms.find((d) => d.otherUserId === target.id);
    if (existing) {
      setActiveConvId(existing.id);
      await load(existing.id, true);
      return;
    }
    const res = await fetch("/api/admin/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "start_dm", targetUserId: target.id }),
    });
    const out = await res.json();
    if (!res.ok) {
      setErr(out.error || "Unable to start conversation.");
      return;
    }
    setActiveConvId(out.conversationId);
    await load(out.conversationId, true);
  }

  async function handleSend(e?: React.FormEvent) {
    if (e) e.preventDefault();
    const text = draft.trim();
    if (!text || !activeConvId || sending) return;
    setSending(true);
    setErr("");
    try {
      const res = await fetch("/api/admin/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send",
          conversationId: activeConvId,
          body: text,
        }),
      });
      const out = await res.json();
      if (!res.ok) {
        setErr(out.error || "Failed to send message.");
        return;
      }
      setDraft("");
      await load(activeConvId, true);
    } finally {
      setSending(false);
    }
  }

  const isGroupActive = Boolean(group && activeConvId === group.id);
  const activeDm = dms.find((d) => d.id === activeConvId);
  const activePerson = activeDm
    ? directory.find((m) => m.id === activeDm.otherUserId) || null
    : null;

  const filteredDirectory = directory.filter((m) =>
    `${m.fullName} ${m.title} ${m.department} ${m.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const teamMembers = filteredDirectory.filter((m) => !m.isAdvisor);
  const advisorMembers = filteredDirectory.filter((m) => m.isAdvisor);

  const renderMemberButton = (m: DirectoryMember) => {
    const dm = dms.find((d) => d.otherUserId === m.id);
    const active = Boolean(dm && dm.id === activeConvId);
    const unread = dm?.unreadCount || 0;
    return (
      <div
        key={m.id}
        className={`w-full px-3 py-2.5 rounded-[2px] border transition-colors flex items-center justify-between gap-2 ${
          active
            ? "bg-emerald-dark border-gold-antique/50 text-ivory"
            : "border-transparent hover:bg-forest-rich text-ivory-muted hover:text-ivory"
        }`}
      >
        <button
          type="button"
          onClick={() => openDirectChat(m)}
          className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
        >
          <div
            className={`h-8 w-8 rounded-full shrink-0 flex items-center justify-center text-[10px] font-semibold border ${
              m.isAdvisor
                ? "border-gold-antique/40 bg-forest-deep text-gold-champagne"
                : "border-gold-antique/55 bg-gold-antique/15 text-gold-champagne"
            }`}
          >
            {getInitials(m.fullName)}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-ivory truncate">{m.fullName}</p>
            <p className="text-[10px] text-ivory-subtle truncate">
              {m.title} · {m.department}
            </p>
          </div>
        </button>
        <div className="flex items-center gap-1.5 shrink-0">
          {unread > 0 && (
            <span className="h-5 min-w-[20px] px-1.5 rounded-full bg-gold-antique text-forest-deep text-[10px] font-bold flex items-center justify-center shrink-0 tabular-nums">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
          <button
            type="button"
            onClick={() => setProfileUserId(m.id)}
            title={`View ${m.fullName}'s profile`}
            aria-label={`View ${m.fullName}'s profile`}
            className="p-1.5 rounded-[2px] text-ivory-subtle hover:text-gold-champagne hover:bg-forest-deep/70 transition-colors"
          >
            <UserIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-serif text-3xl text-ivory">Messages</h1>
        <button
          type="button"
          onClick={() => load(activeConvId, true)}
          className="aestra-btn-ghost !py-1.5 !px-3"
          title="Refresh messages"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      {err && (
        <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-4 py-2 rounded-[2px]">
          {err}
        </p>
      )}

      {loading ? (
        <div className="aestra-card p-10 text-sm text-ivory-muted">Loading internal workspace...</div>
      ) : (
        <div className="aestra-card grid grid-cols-1 lg:grid-cols-12 overflow-hidden h-[calc(100svh-13rem)] min-h-[520px]">
          {/* Left Panel: Company Updates Group + Directory */}
          <aside
            className={`lg:col-span-4 border-b lg:border-b-0 lg:border-r border-border-subtle flex flex-col min-h-0 bg-forest-surface/50 ${
              mobileShowChat ? "hidden lg:flex" : "flex"
            }`}
          >
            <div className="p-3.5 border-b border-border-subtle space-y-3">
              {group && (
                <button
                  type="button"
                  onClick={selectGroup}
                  className={`w-full text-left p-3 rounded-[2px] border transition-colors flex items-center justify-between gap-3 ${
                    isGroupActive
                      ? "bg-emerald-dark border-gold-antique/60"
                      : "bg-forest-deep/70 border-gold-antique/30 hover:border-gold-antique/55"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-9 w-9 rounded-[2px] bg-gold-antique/15 border border-gold-antique/45 flex items-center justify-center shrink-0">
                      <Megaphone className="w-4 h-4 text-gold-champagne" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-gold-champagne truncate">
                        {group.name}
                      </p>
                      <p className="text-[10px] text-ivory-subtle mt-0.5 flex items-center gap-1">
                        <Users className="w-3 h-3" /> {group.memberCount} members · Team &amp; Advisors
                      </p>
                    </div>
                  </div>
                  {group.unreadCount > 0 && (
                    <span className="h-5 min-w-[20px] px-1.5 rounded-full bg-gold-antique text-forest-deep text-[10px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                      {group.unreadCount > 9 ? "9+" : group.unreadCount}
                    </span>
                  )}
                </button>
              )}

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-ivory-subtle absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  className="aestra-input !pl-9 !py-2 text-xs"
                  placeholder="Search team or advisors..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              <div className="space-y-1">
                <p className="px-2 text-[10px] uppercase tracking-[0.18em] text-ivory-subtle mb-1.5">
                  Executive Team ({teamMembers.length})
                </p>
                {teamMembers.length === 0 ? (
                  <p className="px-2 text-xs text-ivory-subtle">No matches.</p>
                ) : (
                  teamMembers.map(renderMemberButton)
                )}
              </div>

              {advisorMembers.length > 0 && (
                <div className="space-y-1 pt-2 border-t border-border-subtle/70">
                  <p className="px-2 text-[10px] uppercase tracking-[0.18em] text-gold-metallic mb-1.5 flex items-center gap-1.5">
                    <Award className="w-3 h-3" /> Advisory Board ({advisorMembers.length})
                  </p>
                  {advisorMembers.map(renderMemberButton)}
                </div>
              )}
            </div>
          </aside>

          {/* Right Panel: Conversation View */}
          <section
            className={`lg:col-span-8 flex flex-col min-h-0 ${
              mobileShowChat ? "flex" : "hidden lg:flex"
            }`}
          >
            {/* Chat Header */}
            <div className="px-4 sm:px-6 py-3.5 border-b border-border-subtle bg-forest-surface/40 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileShowChat(false)}
                  className="lg:hidden p-1.5 border border-border-subtle rounded-[2px] text-ivory-muted hover:text-ivory"
                  aria-label="Back to conversations"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                {isGroupActive ? (
                  <div className="min-w-0">
                    <h2 className="font-serif text-xl text-ivory truncate">Company Updates</h2>
                    <p className="text-[11px] text-gold-metallic truncate">
                      Broadcast group · {group?.memberCount || 0} active team &amp; advisory members
                    </p>
                  </div>
                ) : activePerson ? (
                  <button
                    type="button"
                    onClick={() => setProfileUserId(activePerson.id)}
                    className="min-w-0 text-left group"
                    title="View profile"
                  >
                    <h2 className="font-serif text-xl text-ivory group-hover:text-gold-champagne transition-colors truncate">
                      {activePerson.fullName}
                    </h2>
                    <p className="text-[11px] text-ivory-muted truncate">
                      {activePerson.title} · {activePerson.department}
                    </p>
                  </button>
                ) : (
                  <h2 className="font-serif text-xl text-ivory">Select a conversation</h2>
                )}
              </div>
            </div>

            {/* Security Reminder Strip */}
            <div className="px-4 sm:px-6 py-2 bg-forest-deep/70 border-b border-border-subtle/70 flex items-center gap-2 text-[11px] text-ivory-subtle">
              <ShieldAlert className="w-3.5 h-3.5 text-gold-metallic shrink-0" />
              <span className="truncate">
                Do not share passports, licence scans, medical records, or card details in chat.
              </span>
            </div>

            {/* Message Feed */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-4">
                  <p className="font-serif text-xl text-ivory/90">
                    {isGroupActive
                      ? "No company updates posted yet."
                      : "Start the conversation."}
                  </p>
                  <p className="text-xs text-ivory-subtle mt-1.5 max-w-sm">
                    {isGroupActive
                      ? "Share professional updates, operational notices, and milestones with the entire team and Advisory Board."
                      : "Messages here stay inside Aestra Jets and are immediately revoked if an account is suspended."}
                  </p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.isMine ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[85%] sm:max-w-[75%] rounded-[2px] border px-4 py-3 ${
                        msg.isMine
                          ? "bg-gold-antique/15 border-gold-antique/45 text-ivory"
                          : isGroupActive && msg.isOfficial
                            ? "bg-forest-deep border-gold-antique/40 text-ivory"
                            : "bg-forest-deep border-border-subtle text-ivory"
                      }`}
                    >
                      {(isGroupActive || !msg.isMine) && (
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <button
                            type="button"
                            onClick={() => setProfileUserId(msg.senderId)}
                            className="text-[11px] font-medium text-gold-champagne hover:underline text-left"
                          >
                            {msg.isMine ? "You" : msg.senderName}
                          </button>
                          <span className="text-[10px] uppercase tracking-[0.1em] text-ivory-subtle">
                            {msg.senderTitle}
                          </span>
                          {isGroupActive && msg.isOfficial && (
                            <span className="px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em] bg-gold-antique/20 border border-gold-antique/40 text-gold-champagne rounded-[2px]">
                              Official
                            </span>
                          )}
                          {msg.isAdvisor && (
                            <span className="px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em] bg-forest-rich border border-border-subtle text-ivory-muted rounded-[2px]">
                              Advisor
                            </span>
                          )}
                        </div>
                      )}
                      <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                        {msg.body}
                      </p>
                    </div>
                    <span className="text-[10px] text-ivory-subtle mt-1 tabular-nums px-1">
                      {formatDateTime(msg.createdAt)}
                    </span>
                  </div>
                ))
              )}
              <div ref={endRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSend}
              className="p-3 sm:p-4 border-t border-border-subtle bg-forest-surface/40 flex items-end gap-3"
            >
              <textarea
                rows={2}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={
                  isGroupActive
                    ? "Post a professional update to the whole team & Advisory Board..."
                    : activePerson
                      ? `Message ${activePerson.fullName}...`
                      : "Select a conversation..."
                }
                disabled={!activeConvId || sending}
                className="aestra-input flex-1 resize-none text-sm"
              />
              <button
                type="submit"
                disabled={!draft.trim() || !activeConvId || sending}
                className="aestra-btn-primary !px-5 !py-3 shrink-0"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">{sending ? "Sending..." : "Send"}</span>
              </button>
            </form>
          </section>
        </div>
      )}
      <MemberProfileModal
        userId={profileUserId}
        onClose={() => setProfileUserId(null)}
        onMessage={(targetId) => {
          const member = directory.find((m) => m.id === targetId);
          if (member) openDirectChat(member);
        }}
      />
    </div>
  );
}

export default function AdminMessagesPage() {
  return (
    <Suspense
      fallback={<div className="aestra-card p-10 text-sm text-ivory-muted">Loading messages...</div>}
    >
      <MessagesWorkspace />
    </Suspense>
  );
}
