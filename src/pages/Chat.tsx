import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, CheckCheck, Check, Loader2, Phone, PhoneOff, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { ErrorState, Spinner } from "../components/ui/Primitives";
import { keys, markThreadRead, useSendMessage, useThread } from "../hooks/queries";
import { clockFromIso } from "../lib/format";

export default function Chat() {
  const { bookingId = "" } = useParams();
  const qc = useQueryClient();
  const { data: thread, isLoading, error, refetch } = useThread(bookingId);
  const send = useSendMessage(bookingId);
  const [text, setText] = useState("");
  const [sendError, setSendError] = useState<string | null>(null);
  const bottom = useRef<HTMLDivElement>(null);

  // Opening the thread is what clears the unread badge.
  useEffect(() => {
    if (thread && thread.unreadCount > 0) {
      markThreadRead(bookingId)
        .then(() => qc.invalidateQueries({ queryKey: keys.threads }))
        .catch(() => undefined);
    }
  }, [thread, bookingId, qc]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [thread?.messages?.length]);

  if (isLoading) return <div className="pt-40"><Spinner label="Opening conversation…" /></div>;
  if (error || !thread)
    return (
      <div className="container-page pt-40">
        <ErrorState message={(error as Error)?.message ?? "Conversation not found."} onRetry={() => refetch()} />
      </div>
    );

  // A declined or cancelled booking keeps its history but takes no new
  // messages — the server enforces it too.
  const closed = thread.contact.callHint === "This booking is no longer active.";
  const messages = thread.messages ?? [];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setSendError(null);
    setText("");
    try {
      await send.mutateAsync(body);
    } catch (err) {
      setText(body); // don't lose what they typed
      setSendError((err as Error).message);
    }
  }

  return (
    <div className="container-page max-w-3xl pb-10 pt-28">
      <div className="surface flex h-[calc(100vh-10rem)] min-h-[520px] flex-col overflow-hidden shadow-lift">
        {/* header */}
        <div className="flex items-center gap-3 border-b border-line bg-white px-5 py-4">
          <Link to="/messages" aria-label="Back to messages" className="grid h-9 w-9 place-items-center rounded-full hover:bg-beige/60">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate font-serif text-lg">{thread.title}</p>
            <p className="truncate text-xs text-muted-fg">
              {thread.role === "host" ? thread.stayName : thread.guestName} · {thread.confirmationCode}
            </p>
          </div>
          {thread.contact.canCall && thread.contact.phone ? (
            <a
              href={`tel:${thread.contact.phone.replace(/[^0-9+]/g, "")}`}
              aria-label="Call"
              className="grid h-10 w-10 place-items-center rounded-full bg-forest text-mist"
            >
              <Phone className="h-4 w-4" />
            </a>
          ) : (
            <span title={thread.contact.callHint ?? ""} className="grid h-10 w-10 place-items-center rounded-full bg-beige text-muted-fg">
              <PhoneOff className="h-4 w-4" />
            </span>
          )}
        </div>

        {/* messages */}
        <div className="flex-1 space-y-3 overflow-y-auto bg-mist/60 px-5 py-6">
          {messages.length === 0 ? (
            <div className="grid h-full place-items-center text-center">
              <div>
                <p className="font-serif text-xl">{thread.role === "host" ? "Say hello to your guest" : "Ask your host anything"}</p>
                <p className="mt-1 text-sm text-muted-fg">Early check-in, directions, dietary needs — the property replies here.</p>
              </div>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  layout
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`flex ${m.mine ? "justify-end" : "justify-start"}`}
                >
                  <div className="max-w-[78%]">
                    <div
                      className={`rounded-3xl px-4 py-2.5 text-sm leading-relaxed ${
                        m.mine ? "rounded-br-md bg-forest text-mist" : "rounded-bl-md bg-white text-ink shadow-sm"
                      }`}
                    >
                      {m.body}
                    </div>
                    <p className={`mt-1 flex items-center gap-1 px-1 text-[10px] text-muted-fg ${m.mine ? "justify-end" : ""}`}>
                      {clockFromIso(m.createdAt)}
                      {m.mine && (m.readAt ? <CheckCheck className="h-3 w-3 text-tea" /> : <Check className="h-3 w-3" />)}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
          <div ref={bottom} />
        </div>

        {/* composer */}
        {closed ? (
          <p className="border-t border-line bg-white px-5 py-4 text-center text-xs text-muted-fg">
            This booking is closed. The conversation stays here for your records.
          </p>
        ) : (
          <form onSubmit={submit} className="border-t border-line bg-white p-3">
            {sendError && <p className="mb-2 px-2 text-xs text-danger">{sendError}</p>}
            <div className="flex items-center gap-2">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={2000}
                placeholder={thread.role === "host" ? "Message your guest…" : "Message your host…"}
                className="field !rounded-full"
              />
              <button
                type="submit"
                aria-label="Send"
                disabled={!text.trim() || send.isPending}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-forest text-mist transition-all hover:scale-105 disabled:scale-100 disabled:bg-line disabled:text-muted-fg"
              >
                {send.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
