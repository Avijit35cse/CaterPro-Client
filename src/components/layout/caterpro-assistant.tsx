
"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { getAiChatReply } from "@/lib/customer-client";

type ChatMessage = {
  readonly id: number;
  readonly role: "user" | "assistant";
  readonly content: string;
  readonly isError?: boolean;
  readonly catalogEmpty?: boolean;
  readonly packages?: readonly {
    readonly id: string;
    readonly name: string;
    readonly pricePerPerson: string;
    readonly currency: string;
  }[];
};

const MAX_HISTORY_MESSAGES = 20;

function validateGuestCount(raw: string): string | null {
  if (!/^\d+$/.test(raw)) {
    return "Number of guests must be a whole number.";
  }
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < 1 || value > 100000) {
    return "Number of guests must be between 1 and 100000.";
  }
  return null;
}

function parseBudgetInput(raw: string): number | null {
  let normalized = raw.trim().replace(/^(?:bdt|tk|taka|৳)\s*/i, "");
  normalized = normalized
    .replace(/\s*(?:bdt|tk|taka|৳)$/i, "")
    .replace(/,/g, "")
    .trim();

  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) return null;

  const value = Number(normalized);
  if (!Number.isFinite(value) || value <= 0) return null;
  return value;
}

export function CaterProAssistant() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [eventType, setEventType] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [budget, setBudget] = useState("");
  const [preferences, setPreferences] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "assistant",
      content:
        "Hello! I'm CaterPro Assistant. I can help you explore our catering packages. Tell me about your event, guest count, budget, or food preferences.",
    },
  ]);

  const messageEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const content = draft.trim();
    if (!content || loading) return;

    if (content.length > 2000) {
      setFormError("Your message must be 2000 characters or fewer.");
      return;
    }

    const guestRaw = guestCount.trim();
    let guestCountValue: number | undefined;
    if (guestRaw) {
      const guestError = validateGuestCount(guestRaw);
      if (guestError) {
        setFormError(guestError);
        return;
      }
      guestCountValue = Number(guestRaw);
    }

    const budgetRaw = budget.trim();
    if (budgetRaw && parseBudgetInput(budgetRaw) === null) {
      setFormError(
        "Budget must be a positive amount in BDT, for example 40,000 BDT.",
      );
      return;
    }

    setFormError(null);

    const userMessage: ChatMessage = {
      id: Date.now(),
      role: "user",
      content,
    };

    const conversation = [...messages, userMessage];
    const sendableMessages = conversation
      .filter((message) => !message.isError)
      .slice(-MAX_HISTORY_MESSAGES)
      .map(({ role, content: messageContent }) => ({
        role,
        content: messageContent,
      }));

    setMessages(conversation);
    setDraft("");
    setLoading(true);

    try {
      const result = await getAiChatReply({
        messages: sendableMessages,
        ...(guestCountValue !== undefined
          ? { guestCount: guestCountValue }
          : {}),
        ...(budgetRaw ? { budget: budgetRaw } : {}),
        ...(eventType.trim() ? { eventType: eventType.trim() } : {}),
        ...(preferences.trim() ? { preferences: preferences.trim() } : {}),
      });

      if (!result.ok) {
        setMessages((current) => [
          ...current,
          {
            id: Date.now() + 1,
            role: "assistant",
            content: result.message,
            isError: true,
          },
        ]);
        return;
      }

      setMessages((current) => [
        ...current,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: result.data.reply,
          catalogEmpty: result.data.catalogEmpty === true,
          packages: result.data.groundedPackageReferences,
        },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: Date.now() + 1,
          role: "assistant",
          content:
            "Sorry, I couldn't process your message. Please try again.",
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-[70] flex flex-col items-end gap-3">
      {open && (
        <section
          aria-label="CaterPro Assistant chat"
          className="flex h-[min(39rem,calc(100dvh-7rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-[0.875rem] border border-[#DBD4C2] bg-white shadow-[0_28px_70px_rgba(68,46,19,0.26)]"
        >
          <header className="flex items-center justify-between gap-3 bg-[#442E13] px-4 py-4 text-[#F2EADA]">
            <div>
              <h2 className="font-serif text-lg font-normal uppercase tracking-[0.03em]">CaterPro Assistant</h2>
              <p className="text-xs text-[#F2EADA]/70">
                Your catering package guide
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-lg px-3 py-2 text-xl leading-none hover:bg-white/15"
            >
              ×
            </button>
          </header>

          <details className="border-b border-line bg-paper px-4 py-3">
            <summary className="cursor-pointer text-sm font-semibold text-brand">
              Add your event details (optional)
            </summary>
            <div className="mt-3 grid gap-2">
              <label className="grid gap-1 text-xs font-medium text-ink-muted">
                Event type
                <input
                  value={eventType}
                  onChange={(event) => setEventType(event.target.value)}
                  placeholder="e.g. Wedding"
                  maxLength={160}
                  className="rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink"
                />
              </label>
              <label className="grid gap-1 text-xs font-medium text-ink-muted">
                Number of guests
                <input
                  type="number"
                  min="1"
                  max="100000"
                  step="1"
                  inputMode="numeric"
                  value={guestCount}
                  onChange={(event) => {
                    setGuestCount(event.target.value);
                    setFormError(null);
                  }}
                  placeholder="e.g. 100"
                  className="rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink"
                />
              </label>
              <label className="grid gap-1 text-xs font-medium text-ink-muted">
                Budget
                <input
                  value={budget}
                  onChange={(event) => {
                    setBudget(event.target.value);
                    setFormError(null);
                  }}
                  placeholder="e.g. 50,000 BDT"
                  maxLength={100}
                  className="rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink"
                />
              </label>
              <label className="grid gap-1 text-xs font-medium text-ink-muted">
                Food preferences
                <textarea
                  value={preferences}
                  onChange={(event) => setPreferences(event.target.value)}
                  placeholder="e.g. Traditional Bangladeshi food"
                  maxLength={1000}
                  rows={2}
                  className="resize-y rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink"
                />
              </label>
            </div>
          </details>

          <div
            className="flex-1 space-y-4 overflow-y-auto bg-paper/60 p-4"
            aria-live="polite"
            aria-relevant="additions"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-3 text-sm leading-relaxed ${
                    message.role === "user"
                      ? "rounded-br-sm bg-brand text-white"
                      : "rounded-bl-sm border border-line bg-white text-ink"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{message.content}</p>

                  {message.catalogEmpty && (
                    <p className="mt-2 rounded-lg border border-line bg-paper px-2.5 py-2 text-xs text-ink-muted">
                      Empty catalog: no catering packages are currently listed,
                      so package recommendations are unavailable until packages
                      are added.
                    </p>
                  )}

                  {message.packages && message.packages.length > 0 && (
                    <div className="mt-3 space-y-2 border-t border-line pt-3">
                      <p className="text-xs font-semibold text-brand">
                        Packages referenced from our catalog
                      </p>
                      {message.packages.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-lg bg-brand-soft p-2.5 text-ink"
                        >
                          <p className="font-semibold">{item.name}</p>
                          <p className="mt-1 text-xs text-ink-muted">
                            {item.pricePerPerson} {item.currency} / person
                          </p>
                        </div>
                      ))}
                      <Link
                        href="/packages"
                        onClick={() => setOpen(false)}
                        className="inline-block text-xs font-semibold text-brand underline"
                      >
                        Browse all packages
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div
                role="status"
                className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink-muted"
              >
                <span className="h-2 w-2 animate-pulse rounded-full bg-brand" />
                CaterPro Assistant is thinking…
              </div>
            )}
            <div ref={messageEndRef} />
          </div>

          {formError && (
            <p
              role="alert"
              className="border-t border-line bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
            >
              {formError}
            </p>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-end gap-2 border-t border-line bg-white p-3"
          >
            <label className="sr-only" htmlFor="caterpro-chat-message">
              Your message
            </label>
            <textarea
              id="caterpro-chat-message"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder="Ask about catering packages…"
              rows={2}
              maxLength={2000}
              disabled={loading}
              className="min-w-0 flex-1 resize-none rounded-xl border border-line px-3 py-2 text-sm text-ink outline-none focus:border-brand disabled:bg-paper"
            />
            <button
              type="submit"
              disabled={loading || !draft.trim()}
              className="min-h-10 rounded-full bg-[#F3AE58] px-4 py-2 text-xs font-bold uppercase tracking-[0.04em] text-[#442E13] transition-colors hover:bg-[#442E13] hover:text-[#F2EADA] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Send
            </button>
          </form>
          <p className="bg-white px-3 pb-2 text-center text-[10px] text-ink-muted">
            Suggestions are based on catalog data. Booking and availability
            must be confirmed separately.
          </p>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-label={open ? "Close CaterPro Assistant" : "Chat with CaterPro Assistant"}
        className="inline-flex min-h-14 items-center gap-2 rounded-full border border-[#F2EADA]/35 bg-[#F3AE58] px-5 py-3 font-bold uppercase tracking-[0.04em] text-[#442E13] shadow-[0_16px_36px_rgba(68,46,19,0.28)] transition-all hover:-translate-y-0.5 hover:bg-[#442E13] hover:text-[#F2EADA]"
      >
        <span aria-hidden="true" className="text-xl">✦</span>
        <span>{open ? "Close chat" : "Ask CaterPro"}</span>
      </button>
    </div>
  );
}
