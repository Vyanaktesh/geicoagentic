import { motion, AnimatePresence } from "framer-motion";
import { NODES, GATEWAYS, POOLS, TYPE_ICON, END_STATES } from "../process";
import { Badge } from "./MomentBadge";

// Live, animated swim-lane tracker shown beside the chat.
export default function ClaimTracker({ active, completed, decisions, endState }) {
  return (
    <div className="card rounded-2xl p-4 h-full overflow-auto">
      <div className="flex items-center justify-between mb-3">
        <div className="font-bold text-sm uppercase tracking-wider text-slate-400">Live Process Tracker</div>
        <div className="flex gap-2 text-[10px]">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-brand inline-block" />active</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 inline-block" />done</span>
        </div>
      </div>

      <div className="space-y-2">
        {NODES.map((n) => {
          const isActive = active === n.id;
          const isDone = completed.includes(n.id);
          const dec = decisions[n.gateway];
          const pc = POOLS[n.pool].color;
          return (
            <div key={n.id}>
              <motion.div
                layout
                className={
                  "rounded-xl px-3 py-2 border flex items-center gap-3 transition-all " +
                  (isActive
                    ? "border-brand bg-brand/10 animate-glow"
                    : isDone
                    ? "border-green-600/50 bg-green-500/5"
                    : "border-slate3 bg-slate2/40 opacity-60")
                }
              >
                <span className="text-lg">{isDone ? "✅" : TYPE_ICON[n.type]}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate flex items-center gap-2">
                    {n.name}
                    {n.mot && <span className="w-1.5 h-1.5 rounded-full bg-amber2 inline-block" title="Moment of Truth" />}
                  </div>
                  <div className="text-[11px]" style={{ color: pc }}>
                    {POOLS[n.pool].label} · {n.lane}
                  </div>
                </div>
                {isActive && <span className="text-xs text-brand font-bold animate-pulse">●●●</span>}
              </motion.div>
              <AnimatePresence>
                {n.gateway && (isDone || isActive) && dec && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="ml-8 my-1"
                  >
                    <Badge color={dec.go ? "#22C55E" : "#EF4444"}>
                      ◆ {GATEWAYS[n.gateway].q} → {dec.go ? "continue" : "branch"}
                    </Badge>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      <AnimatePresence>
        {endState && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-4 rounded-xl p-4 text-center border"
            style={{ borderColor: END_STATES[endState].color + "88", background: END_STATES[endState].color + "18" }}
          >
            <div className="text-3xl mb-1">{END_STATES[endState].icon}</div>
            <div className="font-bold" style={{ color: END_STATES[endState].color }}>{END_STATES[endState].label}</div>
            <div className="text-xs text-slate-400">{END_STATES[endState].sub}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
