import { useState } from "react";
import { motion } from "framer-motion";
import ProcessDiagram from "../components/ProcessDiagram";
import MomentBadge from "../components/MomentBadge";
import { POOLS, TYPE_ICON } from "../process";

export default function ProcessExplorer() {
  const [sel, setSel] = useState(null);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="mb-3">
        <div className="text-xs uppercase tracking-wider text-slate-400">Process Explorer</div>
        <h2 className="text-2xl font-black">End-to-End BPMN Map</h2>
      </div>

      <div className="flex flex-wrap gap-3 mb-3 text-xs">
        {Object.entries(POOLS).map(([k, v]) => (
          <span key={k} className="flex items-center gap-1"><span className="w-3 h-3 rounded" style={{ background: v.color }} />{v.label}</span>
        ))}
        <span>⚙️ automated</span>
        <span>📋 manual</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-amber2" />Moment of Truth</span>
        <span>◆ XOR gateway</span>
      </div>

      <ProcessDiagram onSelect={setSel} />

      {sel && (
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="card rounded-2xl p-5 mt-4">
          {sel.type === "node" && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{TYPE_ICON[sel.data.type]}</span>
                <div>
                  <div className="font-bold text-lg">{sel.data.name}</div>
                  <div className="text-xs" style={{ color: POOLS[sel.data.pool].color }}>
                    {POOLS[sel.data.pool].label} · {sel.data.lane} · {sel.data.type} task
                  </div>
                </div>
                {sel.data.mot && <MomentBadge label={sel.data.motLabel} />}
              </div>
              <p className="text-sm text-slate-300">{sel.data.desc}</p>
            </div>
          )}
          {sel.type === "gateway" && (
            <div>
              <div className="font-bold text-lg mb-1 text-amber-300">◆ Gateway {sel.data.id} (XOR)</div>
              <div className="text-sm font-semibold mb-3">{sel.data.q}</div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl p-3 bg-green-500/10 border border-green-600/40">
                  <div className="text-xs text-slate-400 mb-1">Yes / Accepted</div>
                  <div className="text-sm font-semibold text-green-300">{sel.data.yes}</div>
                </div>
                <div className="rounded-xl p-3 bg-red-500/10 border border-red-600/40">
                  <div className="text-xs text-slate-400 mb-1">No / Disputed</div>
                  <div className="text-sm font-semibold text-red-300">{sel.data.no}</div>
                </div>
              </div>
            </div>
          )}
          {sel.type === "end" && (
            <div className="text-center">
              <div className="text-4xl mb-2">{sel.data.icon}</div>
              <div className="font-bold text-lg" style={{ color: sel.data.color }}>{sel.data.label}</div>
              <div className="text-sm text-slate-400">{sel.data.sub}</div>
            </div>
          )}
          <button onClick={() => setSel(null)} className="mt-3 text-xs text-slate-400 hover:text-white">✕ close</button>
        </motion.div>
      )}
      {!sel && <div className="text-center text-sm text-slate-500 mt-4">Click any node, gateway diamond, or end-state circle to inspect it.</div>}
    </div>
  );
}
