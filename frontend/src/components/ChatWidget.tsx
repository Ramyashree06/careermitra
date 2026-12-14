import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Show } from "@clerk/react";
import { Bot, Loader2, MessageCircle, Send, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { apiStream, errorMessage } from "@/lib/api";
import type { ChatMessage } from "@/lib/types";
import { cn } from "@/lib/utils";

const SUGGESTIONS = ["Explain my ATS score", "Which skills should I learn next?", "How do I prepare for interviews?"];

function ChatBody() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || busy) return;
    const history: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setError("");
    setBusy(true);
    const append = (delta: string) =>
      setMessages((prev) => prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: m.content + delta } : m)));
    try {
      await apiStream("/chat", { messages: history }, (ev) => {
        if (typeof ev.delta === "string") append(ev.delta);
        if (typeof ev.error === "string") setError(ev.error);
      });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      // Drop an empty assistant bubble if nothing arrived.
      setMessages((prev) => (prev.length && !prev[prev.length - 1].content ? prev.slice(0, -1) : prev));
      setBusy(false);
    }
  };

  return (
    <>
      <div className="flex-1 space-y-3 overflow-y-auto p-4" data-testid="chatbot-messages">
        {messages.length === 0 && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Hi! I can help with your resume, ATS score, skills to learn, job matching and interview prep. Ask me anything.
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground transition-colors hover:bg-violet-200"
                  data-testid={`chatbot-suggestion-${i}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
            <div
              className={cn(
                "max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm leading-relaxed",
                m.role === "user" ? "bg-brand text-white" : "bg-muted text-foreground",
              )}
              data-testid={m.role === "user" ? "chatbot-user-message" : "chatbot-assistant-message"}
            >
              {m.content || <Loader2 className="size-4 animate-spin text-muted-foreground" />}
            </div>
          </div>
        ))}
        {error && <p className="text-sm text-red-600" data-testid="chatbot-error">{error}</p>}
        <div ref={endRef} />
      </div>
      <form
        className="flex items-end gap-2 border-t p-3"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <Textarea
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          placeholder="Type your question…"
          maxLength={4000}
          className="max-h-28 min-h-10 resize-none"
          data-testid="chatbot-input"
        />
        <Button type="submit" size="icon" className="size-10 shrink-0" disabled={busy || !input.trim()} aria-label="Send" data-testid="chatbot-send-button">
          {busy ? <Loader2 className="animate-spin" /> : <Send />}
        </Button>
      </form>
    </>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  return (
    <>
      {/* Hidden (not unmounted) when closed so the conversation survives toggling; a reload starts fresh. */}
      <div
          className={cn(
            "fixed inset-x-2 bottom-20 z-40 flex h-[70vh] max-h-[560px] flex-col overflow-hidden rounded-2xl border bg-white shadow-2xl sm:inset-x-auto sm:right-6 sm:w-96",
            !open && "hidden",
          )}
          role="dialog"
          aria-label="CareerMitra Assistant"
          data-testid="chatbot-panel"
        >
          <div className="flex items-center justify-between bg-gradient-to-r from-brand to-brand-purple px-4 py-3 text-white">
            <span className="flex items-center gap-2 text-sm font-semibold">
              <Bot className="size-5" /> CareerMitra Assistant
            </span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-md p-1 transition-colors hover:bg-white/20" data-testid="chatbot-close-button">
              <X className="size-4" />
            </button>
          </div>
          {/* Kept mounted while hidden; reloading the page starts a fresh chat. */}
          <Show when="signed-in">
            <ChatBody />
          </Show>
          <Show when="signed-out">
            <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center" data-testid="chatbot-login-prompt">
              <Bot className="size-10 text-brand" />
              <p className="text-sm text-muted-foreground">Log in to chat with CareerMitra Assistant and get personalised career advice.</p>
              <div className="flex gap-2">
                <Link to="/sign-in" className={buttonVariants({ variant: "outline" })} data-testid="chatbot-login-link">Login</Link>
                <Link to="/sign-up" className={buttonVariants()} data-testid="chatbot-signup-link">Sign Up</Link>
              </div>
            </div>
          </Show>
        </div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close CareerMitra Assistant" : "Open CareerMitra Assistant"}
        className="fixed bottom-4 right-4 z-40 grid size-14 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-purple text-white shadow-lg transition-transform hover:scale-105 sm:right-6"
        data-testid="chatbot-toggle-button"
      >
        {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
      </button>
    </>
  );
}
