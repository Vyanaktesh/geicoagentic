export function Badge({ children, color = "#3B82F6", className = "" }) {
  return (
    <span
      className={"inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold " + className}
      style={{ background: color + "22", color, border: "1px solid " + color + "66" }}
    >
      {children}
    </span>
  );
}

export default function MomentBadge({ struggle, label }) {
  if (struggle) {
    return (
      <span
        title="Moment of Struggle"
        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold text-red-300 bg-red-500/15 border border-red-500/50 animate-glowRed"
      >
        ⚠️ Struggle
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold text-amber-300 bg-amber-500/15 border border-amber-500/50">
      🟡 MoT{label ? ": " + label : ""}
    </span>
  );
}
