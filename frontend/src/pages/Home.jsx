import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { END_STATES } from "../process";

export default function Home() {
  const nav = useNavigate();
  return (
    <div className="max-w-5xl mx-auto px-4 py-16 text-center">
      <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity }} className="inline-block mb-6 text-6xl">🚗💥</motion.div>
      <h1 className="text-5xl md:text-6xl font-black tracking-tight mb-4">
        The <span className="grad-text">Auto Damage Claim</span>
        <br />process, brought to life.
      </h1>
      <p className="text-slate-400 max-w-2xl mx-auto text-lg mb-8">
        An interactive, AI-guided simulation of GEICO's end-to-end claim lifecycle — from first notice of loss through
        estimate, payment, supplement and closure. Watch every pool, swim lane, XOR gateway and Moment of Truth animate in real time.
      </p>
      <div className="flex flex-wrap gap-3 justify-center mb-14">
        <button onClick={() => nav("/file")} className="px-6 py-3 rounded-xl bg-brand hover:bg-blue-500 font-semibold text-white shadow-lg shadow-brand/30 transition">Start Your Claim →</button>
        <button onClick={() => nav("/explorer")} className="px-6 py-3 rounded-xl bg-slate2 hover:bg-slate3 font-semibold transition border border-slate3">View Full Process Map</button>
      </div>
      <div className="grid md:grid-cols-3 gap-4 text-left">
        {[
          ["🤖", "AI Claims Assistant", "A LangGraph agent collects your FNOL details in order, then auto-routes the claim through the process graph."],
          ["🔀", "6 XOR Gateways", "Coverage, fraud, photo sufficiency, total-loss, dispute and supplement decisions — each a branching diamond."],
          ["🟡", "Moments of Truth", "Every customer touchpoint is highlighted; Moments of Struggle are flagged in red where the experience breaks."],
        ].map(([i, t, d], x) => (
          <motion.div key={x} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: x * 0.1 }} className="card rounded-2xl p-5">
            <div className="text-3xl mb-2">{i}</div>
            <div className="font-bold mb-1">{t}</div>
            <div className="text-sm text-slate-400">{d}</div>
          </motion.div>
        ))}
      </div>
      <div className="mt-12 grid md:grid-cols-4 gap-3">
        {Object.entries(END_STATES).map(([k, e]) => (
          <div key={k} className="card rounded-xl p-3 flex items-center gap-2 text-sm">
            <span className="text-xl">{e.icon}</span>
            <div>
              <div className="font-semibold leading-tight">{e.label}</div>
              <div className="text-xs text-slate-500">{e.sub}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
