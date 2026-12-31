"use client";

import { useEffect, useRef, useState } from "react";
import { MessageSquare, Send, Sparkles, X } from "lucide-react";
import { sendChatMessage } from "@/lib/api";

const QUICK_PROMPTS = [
  "Tampilkan semua task yang statusnya belum selesai.",
  "Berapa jumlah task yang sudah selesai?",
  "Tugas apa saja yang deadlinenya hari ini?",
  "Siapa assignee dari task Integrasi AI Chatbot Gemini?",
];

function renderInlineBold(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-zinc-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function renderMessageContent(text) {
  const lines = String(text || "").split("\n");
  return (
    <div className="space-y-1">
      {lines.map((line, idx) => {
        if (!line.trim()) {
          return <div key={idx} className="h-1.5" />;
        }
        const bulletMatch = line.match(/^(\s*)[-*]\s+(.*)$/);
        if (bulletMatch) {
          const indentSpaces = bulletMatch[1].length;
          const isNested = indentSpaces >= 2;
          return (
            <div
              key={idx}
              className={`flex items-start gap-1.5 ${isNested ? "pl-4" : ""}`}
            >
              <span className="mt-0.5 shrink-0 text-zinc-500">
                {isNested ? "◦" : "•"}
              </span>
              <span className="min-w-0 flex-1">
                {renderInlineBold(bulletMatch[2])}
              </span>
            </div>
          );
        }
        return <div key={idx}>{renderInlineBold(line)}</div>;
      })}
    </div>
  );
}

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Halo! Saya asisten AI TaskFlow. Tanyakan apa saja seputar daftar task, status, deadline, atau assignee.",
    },
  ]);

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, isOpen]);

  async function submitMessage(text) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const res = await sendChatMessage(trimmed);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.reply },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          isError: true,
          content: err.message || "Gagal mendapatkan jawaban dari AI.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    submitMessage(input);
  }

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {isOpen && (
        <div className="mb-3 flex h-[480px] w-96 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-white/90 bg-white/95 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between bg-zinc-900 px-5 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-violet-300" />
              <div>
                <h3 className="text-sm font-semibold leading-tight">
                  AI Task Assistant
                </h3>
                <p className="text-[11px] text-zinc-400">Powered by Gemini</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-full p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-zinc-900 text-white whitespace-pre-wrap"
                      : msg.isError
                      ? "border border-rose-200 bg-rose-50 text-rose-700 whitespace-pre-wrap"
                      : "bg-zinc-100/90 text-zinc-800"
                  }`}
                >
                  {msg.role === "assistant" && !msg.isError
                    ? renderMessageContent(msg.content)
                    : msg.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl bg-zinc-100 px-4 py-2.5 text-sm text-zinc-500">
                  Sedang membaca data task...
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {messages.length <= 2 && (
            <div className="border-t border-zinc-100 bg-zinc-50/80 px-3 py-2.5">
              <p className="mb-1.5 text-[11px] font-medium text-zinc-500">
                Pertanyaan cepat:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => submitMessage(prompt)}
                    disabled={loading}
                    className="rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-left text-[11px] text-zinc-600 transition hover:border-zinc-900 hover:bg-zinc-900 hover:text-white"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          <form
            onSubmit={handleFormSubmit}
            className="flex items-center gap-2 border-t border-zinc-200/70 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya tentang task..."
              disabled={loading}
              className="flex-1 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-3 text-sm font-semibold text-white shadow-xl transition hover:bg-zinc-800"
        >
          {isOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <MessageSquare className="h-4 w-4 text-violet-300" />
          )}
          <span>{isOpen ? "Tutup Chat" : "AI Assistant"}</span>
        </button>
      </div>
    </div>
  );
}
