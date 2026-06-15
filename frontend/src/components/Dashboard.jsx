import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MONEY } from "../process";
import MomentBadge from "./MomentBadge";
import SupplementFlow from "./SupplementFlow";

function CountUp({ value, dur = 900 }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf, start;
    const step = (t) => {
      if (!start) start = t;
      const p = Math.min((t - start) / dur, 1);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span>${n.toLocaleString()}</span>;
}

export default function Dashboard({ claim, onSimulateSupplement, onExport }) {
  const [supp, setSupp] = useState(false);
  const [method, setMethod] = useState("deposit");

  const timeline = [
    ["🤖", "Claims Assistant", "FNOL intake completed"],
    ["⚙️", "Intake & Triage", "Coverage verified · fraud cleared"],
    ["⚙️", "Photo Estimate", "Estimate generated from photos"],
    ["📋", "Joaquin (Estimator)", "Confirmed estimate $2,340 · repairable"],
    ["⚙️", "Estimate presented", "$2,340 − $500 deductible = $1,840"],
    ["⚙️", "Payments", "Net $1,840 issued to Renata"],
    ["🔧", "Body Shop", "Repair in progress"],
    ["✅", "Claim", "Closed on completion"],
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <div className="text-xs uppercase tracking-wider text-slate-400">Claim Status Dashboard</div>
          <h2 className="text-2xl font-black">Claim {claim?.claim_id || "—"}</h2>
        </div>
        <div className="flex gap-2">
          <button onClick={onExport} className="text-xs px-3 py-1.5 rounded-lg bg-slate2 border border-slate3 hover:bg-slate3">⬇ Export PDF</button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          ["Repair Estimate", MONEY.estimate, "#3B82F6"],
          ["Deductible", MONEY.deductible, "#94A3B8"],
          ["Net Payment", MONEY.net, "#22C55E"],
          ["Supplement", supp ? MONEY.supplement : 0, "#F59E0B"],
        ].map(([l, v, c], i) => (
          <div key={i} className="card rounded-2xl p-4">
            <div className="text-xs text-slate-400 mb-1">{l}</div>
            <div className="text-2xl font-black" style={{ color: c }}>
              <CountUp value={v} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card rounded-2xl p-5">
          <div className="font-bold mb-4 flex items-center gap-2">Claim Timeline <MomentBadge /></div>
          <div className="relative pl-6">
            <div className="absolute left-2 top-1 bottom-1 w-0.5 bg-slate3" />
            {timeline.map(([ic, t, d], i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }} className="relative mb-4">
                <div className={"absolute -left-[18px] w-5 h-5 rounded-full grid place-items-center text-[10px] " + (i < 6 ? "bg-green-500" : i === 6 ? "bg-brand animate-glow" : "bg-slate3")}>
                  {i < 6 ? "✓" : ""}
                </div>
                <div className="flex items-center gap-2">
                  <span>{ic}</span>
                  <div>
                    <div className="text-sm font-semibold flex items-center gap-2">
                      {t}
                      {i === 0 && <MomentBadge label="Filing" />}
                      {i === 5 && <MomentBadge label="Getting paid" />}
                    </div>
                    <div className="text-xs text-slate-400">{d}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="card rounded-2xl p-5">
            <div className="font-bold mb-3 flex items-center gap-2">Payment Method <MomentBadge label="Getting paid" /></div>
            <div className="grid grid-cols-2 gap-2">
              {[
                ["deposit", "Direct Deposit", "1–2 business days", "#22C55E"],
                ["check", "Mailed Check", "5–7 business days", "#94A3B8"],
              ].map(([k, l, t, c]) => (
                <button key={k} onClick={() => setMethod(k)} className={"rounded-xl p-3 border text-left transition " + (method === k ? "border-brand bg-brand/10" : "border-slate3 bg-slate2/40")}>
                  <div className="font-semibold text-sm">{l}</div>
                  <div className="text-xs" style={{ color: c }}>{t}</div>
                </button>
              ))}
            </div>
            <div className="mt-3">
              <div className="h-2 rounded-full bg-slate3 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-brand to-green-400 transition-all duration-700" style={{ width: method === "deposit" ? "90%" : "40%" }} />
              </div>
              <div className="text-xs text-slate-400 mt-1">
                {method === "deposit" ? "$1,840 arriving in 1–2 business days ⚡" : "$1,840 mailed — allow 5–7 business days ✉️"}
              </div>
            </div>
          </div>

          <SupplementFlow onSimulate={() => { setSupp(true); onSimulateSupplement && onSimulateSupplement(); }} />

          <div className="card rounded-2xl p-5 border-red-500/40">
            <div className="font-bold mb-2 flex items-center gap-2">Moment of Struggle <MomentBadge struggle /></div>
            <div className="text-sm text-slate-300 flex items-start gap-2">
              <span className="text-red-400 text-lg">⚠️</span>
              <span>
                <b>No status update while the car sits disassembled.</b> During the supplement review the customer gets no proactive communication — the highest-anxiety point in the repair, and the biggest chance to improve the experience.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
