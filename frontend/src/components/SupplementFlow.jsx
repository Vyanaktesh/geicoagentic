import { useState } from "react";
import { motion } from "framer-motion";
import { MONEY } from "../process";

// Supplement sub-process: shop request → Adaeze review → approval → shop payment.
export default function SupplementFlow({ onSimulate }) {
  const [stage, setStage] = useState(0);

  const run = async () => {
    setStage(1);
    if (onSimulate) onSimulate();
    setTimeout(() => setStage(2), 900);
    setTimeout(() => setStage(3), 2000);
    setTimeout(() => setStage(4), 3000);
  };

  const steps = [
    [1, "🔧", "Body Shop", `Raised supplement request — hidden frame damage ($${MONEY.supplement})`],
    [2, "📋", "Adaeze (Adjuster)", "Reviewing supplement documentation…"],
    [3, "✅", "Adaeze (Adjuster)", `Supplement approved — $${MONEY.supplement}`],
    [4, "⚙️", "Payments", `Paid body shop directly — $${MONEY.supplement}`],
  ];

  return (
    <div className="card rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="font-bold">Supplement (Hidden Damage)</div>
        {stage === 0 && (
          <button onClick={run} className="text-xs px-3 py-1.5 rounded-lg bg-amber2/20 border border-amber2/50 text-amber-200 font-semibold hover:bg-amber2/30">
            Simulate shop finding hidden damage
          </button>
        )}
      </div>
      {stage === 0 ? (
        <div className="text-sm text-slate-400">
          During repair the shop may find damage hidden behind the bumper. Trigger the supplement sub-process to see Adaeze's review and the shop payment.
        </div>
      ) : (
        <div className="space-y-2">
          {steps.map(([s, ic, who, txt]) => (
            <motion.div
              key={s}
              initial={{ opacity: 0 }}
              animate={{ opacity: stage >= s ? 1 : 0.4 }}
              className={"rounded-xl px-3 py-2 border flex items-center gap-2 text-sm " + (stage >= s ? "border-amber2/50 bg-amber2/10" : "border-slate3 bg-slate2/30")}
            >
              <span>{stage === s ? "⏳" : ic}</span>
              <div>
                <div className="font-semibold text-xs">{who}</div>
                <div className="text-xs text-slate-400">{txt}</div>
              </div>
            </motion.div>
          ))}
          {stage >= 4 && (
            <div className="text-center text-sm font-semibold text-green-400">
              Total paid out: ${(MONEY.net + MONEY.supplement).toLocaleString()} (${MONEY.net.toLocaleString()} to Renata + ${MONEY.supplement} to shop)
            </div>
          )}
        </div>
      )}
    </div>
  );
}
