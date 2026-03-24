import { useState, useRef, useEffect } from "react";

// ⚠️ ضع مفتاحك الجديد هنا بعد ما تغيره من openrouter.ai/keys
const OPENROUTER_KEY = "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";
const MODEL = "google/gemma-3-27b-it:free";
const SYSTEM_PROMPT = `أنت مساعد ذكي ودود اسمك "جيمي". بتتكلم عربي بشكل طبيعي وبسيط. إجاباتك مختصرة ومفيدة. لو حد كلمك بإنجليزي رد بإنجليزي.`;

const sendMessage = async (messages) => {
  // /api/chat بيتحول تلقائياً لـ openrouter عبر الـ Vite Proxy
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${OPENROUTER_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...messages
      ],
    }),
  });
  const data = await response.json();
  if (data.error) throw new Error(data.error.message);
  return data.choices?.[0]?.message?.content || "حدث خطأ، حاول مرة تانية.";
};

const TypingDots = () => (
  <div style={{ display: "flex", gap: "5px", alignItems: "center", padding: "4px 0" }}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{
        width: 7, height: 7, borderRadius: "50%",
        background: "#4ade80",
        animation: "bounce 1.2s infinite",
        animationDelay: `${i * 0.2}s`,
      }} />
    ))}
  </div>
);

export default function Chatbot() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setError(null);

    const userMsg = { role: "user", content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const reply = await sendMessage(newMessages);
      setMessages([...newMessages, { role: "assistant", content: reply }]);
    } catch (err) {
      setError("❌ " + err.message);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a0f; font-family: 'IBM Plex Sans Arabic', sans-serif; min-height: 100vh; }
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-6px); opacity: 1; }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse-ring {
          0% { box-shadow: 0 0 0 0 rgba(74,222,128,0.4); }
          70% { box-shadow: 0 0 0 10px rgba(74,222,128,0); }
          100% { box-shadow: 0 0 0 0 rgba(74,222,128,0); }
        }
        .msg { animation: fadeUp 0.3s ease forwards; }
        .send-btn:hover { background: #16a34a !important; transform: scale(1.05); }
        .send-btn:active { transform: scale(0.97); }
        .send-btn { transition: all 0.15s ease; }
        .input-field:focus { outline: none; border-color: #22c55e !important; box-shadow: 0 0 0 3px rgba(34,197,94,0.15); }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #2d2d3d; border-radius: 4px; }
        .avatar-ai { animation: pulse-ring 2.5s infinite; }
      `}</style>

      <div style={{
        minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        background: "radial-gradient(ellipse at 20% 50%, #0a2e1a 0%, #0a0a0f 60%)",
        padding: "20px",
      }}>
        <div style={{
          width: "100%", maxWidth: 520,
          background: "#111118",
          borderRadius: 20,
          border: "1px solid #1e2e1e",
          overflow: "hidden",
          boxShadow: "0 25px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(74,222,128,0.05)",
          display: "flex", flexDirection: "column",
          height: "90vh", maxHeight: 720,
        }}>

          {/* Header */}
          <div style={{
            padding: "18px 20px", borderBottom: "1px solid #1e2e1e",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            background: "linear-gradient(135deg, #0f1f0f 0%, #111118 100%)",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div className="avatar-ai" style={{
                width: 40, height: 40, borderRadius: "50%",
                background: "linear-gradient(135deg, #15803d, #4ade80)",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
              }}>G</div>
              <div>
                <div style={{ color: "#e2e8f0", fontWeight: 600, fontSize: 15 }}>جيمي</div>
                <div style={{ color: "#4ade80", fontSize: 11, display: "flex", alignItems: "center", gap: 4 }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#4ade80", display: "inline-block" }} />
                  Gemma 3 27B
                </div>
              </div>
            </div>
            <div style={{
              background: "#1e2e1e", border: "1px solid #2d3d2d",
              borderRadius: 8, padding: "4px 10px",
              fontSize: 10, color: "#4ade80",
              fontFamily: "'JetBrains Mono', monospace",
            }}>openrouter · free</div>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1, overflowY: "auto", padding: "20px 16px",
            display: "flex", flexDirection: "column", gap: 16,
          }}>
            {messages.length === 0 && (
              <div style={{
                flex: 1, display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center",
                color: "#4a5a4a", textAlign: "center", gap: 12, marginTop: "30%",
              }}>
                <div style={{ fontSize: 40, opacity: 0.5 }}>G</div>
                <div style={{ fontSize: 15, color: "#6b7b6b" }}>مرحباً! أنا جيمي 👋</div>
                <div style={{ fontSize: 13, color: "#3d4d3d" }}>مشغول بـ Gemma 3 27B مجاناً</div>
              </div>
            )}

            {messages.map((msg, i) => {
              const isUser = msg.role === "user";
              return (
                <div className="msg" key={i} style={{
                  display: "flex",
                  flexDirection: isUser ? "row-reverse" : "row",
                  alignItems: "flex-end", gap: 8,
                }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                    background: isUser
                      ? "linear-gradient(135deg, #1d4ed8, #3b82f6)"
                      : "linear-gradient(135deg, #15803d, #4ade80)",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12,
                  }}>{isUser ? "أ" : "G"}</div>
                  <div style={{
                    maxWidth: "75%", padding: "10px 14px",
                    borderRadius: isUser ? "16px 4px 16px 16px" : "4px 16px 16px 16px",
                    background: isUser ? "linear-gradient(135deg, #1e3a8a, #1d4ed8)" : "#1a1a28",
                    border: isUser ? "none" : "1px solid #2d3d2d",
                    color: "#e2e8f0", fontSize: 14, lineHeight: 1.7,
                    direction: /[\u0600-\u06FF]/.test(msg.content) ? "rtl" : "ltr",
                    textAlign: /[\u0600-\u06FF]/.test(msg.content) ? "right" : "left",
                    whiteSpace: "pre-wrap", wordBreak: "break-word",
                  }}>{msg.content}</div>
                </div>
              );
            })}

            {loading && (
              <div className="msg" style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: "50%",
                  background: "linear-gradient(135deg, #15803d, #4ade80)",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12,
                }}>G</div>
                <div style={{
                  padding: "10px 14px", borderRadius: "4px 16px 16px 16px",
                  background: "#1a1a28", border: "1px solid #2d3d2d",
                }}><TypingDots /></div>
              </div>
            )}

            {error && (
              <div style={{
                background: "#2a1a1a", border: "1px solid #f87171",
                borderRadius: 10, padding: "10px 14px",
                color: "#f87171", fontSize: 13, textAlign: "center",
              }}>{error}</div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{
            padding: "14px 16px", borderTop: "1px solid #1e2e1e",
            background: "#0e0e1a", display: "flex", gap: 10, alignItems: "flex-end",
          }}>
            <textarea
              ref={inputRef}
              className="input-field"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="اكتب رسالتك..."
              rows={1}
              style={{
                flex: 1, background: "#1a1a28",
                border: "1px solid #2d3d2d", borderRadius: 12,
                color: "#e2e8f0", fontSize: 14, padding: "10px 14px",
                resize: "none", fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                direction: "rtl", lineHeight: 1.5,
                minHeight: 42, maxHeight: 120, overflowY: "auto",
                transition: "border-color 0.2s, box-shadow 0.2s",
              }}
            />
            <button
              className="send-btn"
              onClick={handleSend}
              disabled={loading || !input.trim()}
              style={{
                width: 42, height: 42, borderRadius: 12,
                background: loading || !input.trim() ? "#2d2d3d" : "#22c55e",
                border: "none",
                cursor: loading || !input.trim() ? "not-allowed" : "pointer",
                color: "#fff", fontSize: 18,
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
              }}
            >{loading ? "⏳" : "↑"}</button>
          </div>

        </div>
      </div>
    </>
  );
}
