import { useState, useRef, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Sparkles, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Msg = { role: "user" | "assistant"; content: string };
type ConversationState = "anonymous" | "qualifying" | "qualified";

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const INTENT_KEYWORDS = [
  "honeymoon", "scuba", "diving", "havelock", "neil", "port blair",
  "luxury", "adventure", "family", "budget", "itinerary",
  "package", "nights", "days", "₹", "rupees", "inr", "lakh", "k",
];

const STARTERS = [
  "Best 6-day honeymoon itinerary?",
  "Which island is best for scuba diving?",
  "When is the ideal time to visit?",
  "Suggest a family-friendly package",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Hi there 👋 I'm **Coral**, your Andaman Travel Specialist. Tell me what you're dreaming of — a quiet honeymoon, an adventure-packed week, world-class scuba — and I'll craft a plan just for you. 🌊",
    },
  ]);
  const [streaming, setStreaming] = useState(false);
  const [convState, setConvState] = useState<ConversationState>("anonymous");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Derive conversation state from messages (stealth qualification)
  useEffect(() => {
    const userText = messages
      .filter((m) => m.role === "user")
      .map((m) => m.content.toLowerCase())
      .join(" ");
    const hasEmail = EMAIL_RE.test(userText);
    const hasIntent = INTENT_KEYWORDS.some((k) => userText.includes(k));
    if (hasEmail && hasIntent) setConvState("qualified");
    else if (hasIntent || userText.length > 60) setConvState("qualifying");
    else setConvState("anonymous");
  }, [messages]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streaming]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || streaming) return;
    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setStreaming(true);

    try {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ messages: next.map((m) => ({ role: m.role, content: m.content })) }),
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({ error: "Request failed" }));
        toast.error(data.error || "Unable to reach Coral right now.");
        setMessages(next);
        setStreaming(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let assistantText = "";
      setMessages([...next, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith("data:")) continue;
          const payload = trimmed.slice(5).trim();
          if (payload === "[DONE]") continue;
          try {
            const json = JSON.parse(payload);
            const delta = json.choices?.[0]?.delta?.content ?? "";
            if (delta) {
              assistantText += delta;
              setMessages([...next, { role: "assistant", content: assistantText }]);
            }
          } catch {
            // ignore
          }
        }
      }
    } catch (e) {
      toast.error("Network error. Please try again.");
    } finally {
      setStreaming(false);
    }
  }

  function renderContent(text: string) {
    return (
      <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-1.5 prose-ul:my-1.5 prose-ol:my-1.5 prose-headings:my-2 prose-headings:font-display">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{text || "…"}</ReactMarkdown>
      </div>
    );
  }

  const stateBadge = useMemo(() => {
    if (convState === "qualified") return { label: "Qualified", icon: BadgeCheck, color: "bg-emerald-400" };
    if (convState === "qualifying") return { label: "Listening", icon: null, color: "bg-amber-400" };
    return { label: "Online", icon: null, color: "bg-emerald-300" };
  }, [convState]);

  return (
    <>
      {/* Trigger bubble */}
      <motion.button
        onClick={() => setOpen((o) => !o)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-6 left-6 z-[60] h-14 w-14 rounded-full shadow-2xl flex items-center justify-center text-white"
        style={{
          background: "linear-gradient(135deg, hsl(var(--ocean-teal)), hsl(var(--primary)))",
          boxShadow: "0 10px 40px -10px hsl(var(--primary) / 0.6)",
        }}
        aria-label="Open AI Travel Specialist"
      >
        <AnimatePresence mode="wait">
          {open ? (
            <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X size={22} />
            </motion.span>
          ) : (
            <motion.span key="msg" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <MessageCircle size={22} />
            </motion.span>
          )}
        </AnimatePresence>
        {!open && (
          <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-amber-400 animate-pulse" />
        )}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-24 left-6 z-[60] w-[min(92vw,400px)] h-[min(75vh,620px)] rounded-2xl overflow-hidden flex flex-col border backdrop-blur-xl"
            style={{
              background: "hsl(var(--background) / 0.85)",
              borderColor: "hsl(var(--border) / 0.6)",
              boxShadow: "0 30px 80px -20px hsl(var(--primary) / 0.4)",
            }}
          >
            {/* Header */}
            <div className="px-4 py-3 flex items-center gap-3 text-white"
              style={{ background: "linear-gradient(135deg, hsl(var(--ocean-teal)), hsl(var(--primary)))" }}>
              <div className="h-9 w-9 rounded-full bg-white/20 flex items-center justify-center">
                <Sparkles size={18} />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-sm flex items-center gap-1.5">
                  Coral · AI Travel Specialist
                  {convState === "qualified" && (
                    <BadgeCheck size={14} className="text-emerald-300" />
                  )}
                </div>
                <div className="text-[11px] opacity-80 flex items-center gap-1.5">
                  <span className={`h-1.5 w-1.5 rounded-full ${stateBadge.color} animate-pulse`} />
                  {stateBadge.label} · Andaman Fiesta
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="opacity-80 hover:opacity-100"><X size={18} /></button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-4 space-y-3 bg-muted/10">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      m.role === "user"
                        ? "bg-primary text-primary-foreground rounded-br-sm"
                        : "bg-card/80 text-card-foreground border border-border/60 backdrop-blur-md rounded-bl-sm"
                    }`}
                  >
                    {renderContent(m.content || (streaming ? "…" : ""))}
                  </div>
                </div>
              ))}
              {streaming && messages[messages.length - 1]?.role === "user" && (
                <div className="flex justify-start">
                  <div className="bg-card/80 border border-border/60 backdrop-blur-md rounded-2xl rounded-bl-sm px-4 py-3 text-sm flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="h-2 w-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "120ms" }} />
                    <span className="h-2 w-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "240ms" }} />
                  </div>
                </div>
              )}

              {messages.length === 1 && !streaming && (
                <div className="pt-2 space-y-1.5">
                  <div className="text-[11px] uppercase tracking-wider text-muted-foreground px-1">Try asking</div>
                  {STARTERS.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="block w-full text-left text-xs px-3 py-2 rounded-lg border border-border bg-card hover:bg-accent hover:text-accent-foreground transition"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="border-t border-border/60 p-2 flex items-end gap-2 bg-background/80 backdrop-blur-md"
            >
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send(input);
                  }
                }}
                rows={1}
                placeholder="Ask Coral anything…"
                className="flex-1 resize-none bg-muted/30 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40 max-h-28"
                disabled={streaming}
              />
              <Button
                type="submit"
                size="icon"
                disabled={!input.trim() || streaming}
                className="rounded-xl shrink-0"
              >
                <Send size={16} />
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}