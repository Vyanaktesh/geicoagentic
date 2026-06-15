import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

// Conversational claim interface (left panel of File a Claim).
export default function ClaimChat({ messages, phase, upload, onSend, onReset, onDemo, scenario, setScenario, onOpenStatus, endState }) {
  const [input, setInput] = useState("");
  const [showScenario, setShowScenario] = useState(false);
  const scrollRef = useRef();

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, phase]);

  const handleSend = () => {
    if (!input.trim()) return;
    onSend(input.trim());
    setInput("");
  };

  const toggles = [
    ["coverage_valid", "Coverage valid"],
    ["fraud_flagged", "Fraud flag raised"],
    ["photos_sufficient", "Photos sufficient"],
    ["total_loss", "Above total-loss threshold"],
    ["estimate_accepted", "Estimate accepted"],
  ];

  return (
    <div className="card rounded-2xl flex flex-col" style={{ height: "80vh" }}>
      <div className="px-4 py-3 border-b border-slate3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand to-cust grid place-items-center">🤖</div>
          <div>
            <div className="font-bold text-sm">GEICO Claims Assistant</div>
            <div className="text-[11px] text-green-400">● online</div>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowScenario((s) => !s)} className="text-xs px-2 py-1 rounded-lg bg-slate2 hover:bg-slate3 border border-slate3">⚙ Scenario</button>
          <button onClick={onReset} className="text-xs px-2 py-1 rounded-lg bg-slate2 hover:bg-slate3 border border-slate3">↻ Reset</button>
        </div>
      </div>

      {showScenario && (
        <div className="px-4 py-3 border-b border-slate3 bg-slate2/40 text-xs space-y-2">
          <div className="text-slate-400 mb-1">Steer the outcome (defaults = happy path):</div>
          {toggles.map(([k, l]) => (
            <label key={k} className="flex items-center justify-between gap-2 cursor-pointer">
              <span>{l}</span>
              <input
                type="checkbox"
                checked={scenario[k]}
                disabled={phase !== "idle" && phase !== "intake"}
                onChange={(e) => setScenario((s) => ({ ...s, [k]: e.target.checked }))}
                className="accent-brand w-4 h-4"
              />
            </label>
          ))}
        </div>
      )}

      <div ref={scrollRef} className="flex-1 overflow-auto p-4 space-y-3">
        {messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className={"flex " + (m.from === "user" ? "justify-end" : "justify-start")}
          >
            <div
              className={
                "max-w-[80%] px-3 py-2 rounded-2xl text-sm " +
                (m.from === "user" ? "bg-brand text-white rounded-br-sm" : "bg-slate2 border border-slate3 rounded-bl-sm")
              }
            >
              {m.text}
            </div>
          </motion.div>
        ))}
        {phase === "processing" && <div className="text-center text-xs text-slate-500 animate-pulse">processing claim…</div>}
      </div>

      <div className="p-3 border-t border-slate3">
        {(phase === "idle" || phase === "intake") && (
          <>
            {phase === "idle" && (
              <button onClick={onDemo} className="w-full mb-2 px-3 py-2 rounded-xl bg-amber2/20 border border-amber2/50 text-amber-200 text-sm font-semibold hover:bg-amber2/30">
                ▶ Demo Mode — auto-run the full happy path
              </button>
            )}
            {upload ? (
              <button onClick={() => onSend("[uploaded 4 photos]")} className="w-full px-3 py-2 rounded-xl bg-slate2 border border-dashed border-slate3 hover:border-brand text-sm">
                📷 Click to simulate photo upload
              </button>
            ) : (
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder={phase === "idle" ? "Start your claim…" : "Type your answer…"}
                  className="flex-1 bg-slate2 border border-slate3 rounded-xl px-3 py-2 text-sm outline-none focus:border-brand"
                />
                <button onClick={handleSend} className="px-4 py-2 rounded-xl bg-brand hover:bg-blue-500 text-white text-sm font-semibold">Send</button>
              </div>
            )}
          </>
        )}
        {phase === "done" && endState === "closed" && (
          <button onClick={onOpenStatus} className="w-full px-3 py-2 rounded-xl bg-green-600 hover:bg-green-500 text-white text-sm font-semibold">
            Open Claim Status →
          </button>
        )}
      </div>
    </div>
  );
}
