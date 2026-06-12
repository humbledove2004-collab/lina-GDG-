import { useState, useRef, useEffect, FormEvent } from "react";
import { Send, Sparkles, MessageSquare, AlertCircle, Phone, Clock, ShieldCheck, HeartPulse } from "lucide-react";
import { ChatMessage } from "../types";

interface AIConciergeProps {
  initialIncomingPrompt?: string;
  onClearPrompt?: () => void;
}

export default function AIConcierge({ initialIncomingPrompt, onClearPrompt }: AIConciergeProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "m-welcome",
      role: "model",
      text: "Warm greetings! I am Dr. Julianne S., your Aegis Care AI Health Concierge. How may I assist you with your recovery progression, physiological vitals log review, or lifestyle questionnaires today?",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  const SUGGESTED_CHATS = [
    { label: "Evaluate Cardiology Trends", text: "Please evaluate my recent cardiovascular series (Resting Pulse: 70 bpm, Blood Pressure: 117/75). Is this in optimal range?" },
    { label: "Analyze Sleep & Performance", text: "My sleep dropped to 5.5 hours on June 09. What restorative habits recommend you to mitigate metabolic stress?" },
    { label: "Glucose Management Tip", text: "How can I avoid fasting glucose spikes, and what prebiotic lifestyle changes are recommended?" },
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  useEffect(() => {
    if (initialIncomingPrompt) {
      handleSendMessage(initialIncomingPrompt);
      if (onClearPrompt) onClearPrompt();
    }
  }, [initialIncomingPrompt]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    setApiError(null);
    const userMsgId = `user-${Date.now()}`;
    const newUserMessage: ChatMessage = {
      id: userMsgId,
      role: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, newUserMessage]);
    setInputText("");
    setLoading(true);

    try {
      // Map current message logs (excluding system messages or similar) for historical context
      const chatHistory = messages.map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const res = await fetch("/api/concierge", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          history: chatHistory,
          message: textToSend,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Communication error with Aegis Care server.");
      }

      const data = await res.json();

      const conciergeMsg: ChatMessage = {
        id: `concierge-${Date.now()}`,
        role: "model",
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, conciergeMsg]);
    } catch (err: any) {
      console.error(err);
      setApiError(err.message || "An unexpected error occurred. Please check your network connection.");
    } finally {
      setLoading(false);
    }
  };

  const formSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleSendMessage(inputText);
  };

  return (
    <div className="bg-[#6b705c] rounded-[32px] p-6 text-white flex flex-col h-full shadow-lg border border-[#e5e5df]/10" id="ai-concierge-console">
      {/* Concierge Header Details */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#ddbea9]">
            Aegis Care 24/7 Portal
          </span>
          <h3 className="text-2xl font-serif italic mt-1 flex items-center gap-2">
            <HeartPulse className="w-5 h-5 text-[#ddbea9]" />
            On-Demand Support
          </h3>
        </div>

        <div className="flex items-center gap-3 bg-white/10 px-3.5 py-1.5 rounded-2xl border border-white/15">
          <div className="w-8 h-8 rounded-full bg-[#ddbea9] border border-white/20 flex items-center justify-center text-[#434343] font-bold text-xs">
            JS
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-bold font-serif leading-none">Dr. Julianne S.</p>
            <p className="text-[9px] text-[#ede9e3] tracking-wide mt-0.5">Primary Care Liaison</p>
          </div>
          <div className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </div>
        </div>
      </div>

      {/* Suggested clinical logs helper pills */}
      {messages.length === 1 && (
        <div className="mb-4 space-y-1.5 bg-white/5 p-3 rounded-2xl border border-white/5">
          <p className="text-[10px] font-bold text-[#ddbea9] uppercase tracking-wider mb-2 flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Popular Consultations
          </p>
          <div className="flex flex-col gap-1.5">
            {SUGGESTED_CHATS.map((sc, scIdx) => (
              <button
                key={scIdx}
                onClick={() => handleSendMessage(sc.text)}
                className="w-full text-left bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-xl text-[11px] text-[#ede9e3] font-semibold transition truncate"
              >
                {sc.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Chat Messages Log Area */}
      <div
        className="flex-1 bg-[#ede9e3] text-[#434343] rounded-2xl p-4 overflow-y-auto max-h-[300px] sm:max-h-[380px] space-y-3.5 shadow-inner"
        ref={scrollRef}
        id="messages-viewport"
      >
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col max-w-[85%] ${m.role === "user" ? "ml-auto items-end" : "mr-auto items-start"}`}
          >
            <div
              className={`p-3 rounded-2xl text-xs leading-relaxed font-sans shadow-xs ${
                m.role === "user"
                  ? "bg-[#6b705c] text-white rounded-tr-none"
                  : "bg-white text-[#434343] rounded-tl-none border border-[#e5e5df]"
              }`}
            >
              {/* Parse markdown style newlines beautifully */}
              <div className="whitespace-pre-line">{m.text}</div>
            </div>
            <span className="text-[9px] text-[#434343]/60 italic mt-1 px-1">
              {m.role === "user" ? "You" : "Dr. Julianne S."} • {m.timestamp}
            </span>
          </div>
        ))}

        {loading && (
          <div className="flex flex-col max-w-[80%] mr-auto items-start">
            <div className="bg-white text-[#434343] rounded-2xl rounded-tl-none p-3.5 border border-[#e5e5df] shadow-xs flex items-center gap-2">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#cb997e] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#cb997e]"></span>
              </span>
              <p className="text-xs italic text-[#434343]/70 font-semibold">Consulting Clinical Knowledge Base...</p>
            </div>
          </div>
        )}

        {apiError && (
          <div className="bg-red-50 text-red-800 p-3 rounded-xl text-xs flex items-center gap-1.5 border border-red-100">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{apiError}</span>
          </div>
        )}
      </div>

      {/* Input bar and disclaimers footer */}
      <form onSubmit={formSubmit} className="mt-4 flex gap-2" id="ai-chat-input-row">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Consult clinical advice, vitals trends..."
          className="flex-1 bg-white text-[#434343] placeholder-neutral-400 text-xs rounded-xl px-4 py-3 border border-[#e5e5df] focus:outline-none focus:ring-1 focus:ring-[#cb997e]"
          disabled={loading}
        />
        <button
          type="submit"
          className="bg-[#ddbea9] hover:bg-[#cb997e] text-[#434343] hover:text-white font-bold p-3 rounded-xl transition duration-150 flex items-center justify-center shrink-0 shadow-sm"
          disabled={loading || !inputText.trim()}
          id="chat-send-btn"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      {/* Professional clinical footnote */}
      <div className="mt-4 pt-3 border-t border-white/10 text-center flex items-center justify-center gap-1.5 text-[9px] text-[#ede9e3] tracking-wide">
        <ShieldCheck className="w-3.5 h-3.5 text-[#ddbea9]" />
        <span>Priority Clinical Line: (800) 555-0199 • HIPAA Compliant Secure Server Proxy</span>
      </div>
    </div>
  );
}
