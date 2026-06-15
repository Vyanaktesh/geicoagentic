import { useState } from "react";
import { NODES, GATEWAYS, POOLS, TYPE_ICON, END_STATES } from "../process";
import GatewayNode from "./GatewayNode";

// Hardcoded BPMN swim-lane SVG (layout is intentionally static, per spec).
export default function ProcessDiagram({ onSelect }) {
  const [zoom, setZoom] = useState(1);

  const laneY = { customer: 70, assistant: 180, triage: 290, photo: 400, estimator: 510, adjuster: 620, payments: 730, bodyshop: 840 };
  const N = (x, lane, node) => ({ x, y: laneY[lane] + 20, node });
  const place = {
    intake: N(180, "assistant", NODES[0]),
    coverage_verify: N(330, "triage", NODES[1]),
    fraud_screen: N(480, "triage", NODES[2]),
    estimate: N(630, "photo", NODES[3]),
    estimator_review: N(780, "estimator", NODES[4]),
    present_estimate: N(930, "triage", NODES[5]),
    payment: N(1080, "payments", NODES[6]),
    supplement: N(1230, "adjuster", NODES[7]),
    closure: N(1380, "triage", NODES[8]),
  };
  const gw = {
    1: { x: 405, y: laneY.triage + 20 }, 2: { x: 555, y: laneY.triage + 20 }, 3: { x: 705, y: laneY.photo + 20 },
    4: { x: 855, y: laneY.estimator + 20 }, 5: { x: 1005, y: laneY.triage + 20 }, 6: { x: 1305, y: laneY.adjuster + 20 },
  };
  const ends = [
    { id: "denied", x: 405, y: laneY.customer + 20 },
    { id: "siu", x: 555, y: laneY.customer + 20 },
    { id: "total_loss", x: 855, y: laneY.customer + 20 },
    { id: "closed", x: 1455, y: laneY.customer + 20 },
  ];
  const lanes = [
    ["customer", "Customer", "#A855F7"],
    ["assistant", "Claims Assistant", "#3B82F6"],
    ["triage", "Intake & Triage System", "#3B82F6"],
    ["photo", "Photo Estimate System", "#3B82F6"],
    ["estimator", "Damage Estimator (Joaquin)", "#3B82F6"],
    ["adjuster", "Claims Adjuster (Adaeze)", "#3B82F6"],
    ["payments", "Payments System", "#3B82F6"],
    ["bodyshop", "Body Shop", "#94A3B8"],
  ];
  const W = 1560, H = 920;

  const Arrow = ({ x1, y1, x2, y2, color = "#475569", dashed }) => (
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="2" strokeDasharray={dashed ? "5 5" : "none"} markerEnd="url(#arr)" />
  );
  const Node = ({ p }) => {
    const n = p.node;
    const c = POOLS[n.pool].color;
    return (
      <g style={{ cursor: "pointer" }} onClick={() => onSelect({ type: "node", data: n })}>
        <rect x={p.x - 58} y={p.y - 26} width="116" height="52" rx="10" fill="#1E293B" stroke={c} strokeWidth="2" />
        <text x={p.x} y={p.y - 6} textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="700">{TYPE_ICON[n.type]} {n.lane.split(" ")[0]}</text>
        <text x={p.x} y={p.y + 9} textAnchor="middle" fill="#94A3B8" fontSize="8.5">{n.name.length > 20 ? n.name.slice(0, 18) + "…" : n.name}</text>
        {n.mot && <circle cx={p.x + 50} cy={p.y - 18} r="5" fill="#F59E0B" />}
      </g>
    );
  };
  const End = ({ e }) => {
    const es = END_STATES[e.id];
    return (
      <g style={{ cursor: "pointer" }} onClick={() => onSelect({ type: "end", data: { id: e.id, ...es } })}>
        <circle cx={e.x} cy={e.y} r="26" fill="#0F172A" stroke={es.color} strokeWidth="3" />
        <text x={e.x} y={e.y + 6} textAnchor="middle" fontSize="18">{es.icon}</text>
      </g>
    );
  };

  const p = place;
  return (
    <div>
      <div className="flex items-center justify-end gap-2 mb-2">
        <button onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))} className="w-8 h-8 rounded-lg bg-slate2 border border-slate3">−</button>
        <span className="text-sm w-12 text-center">{Math.round(zoom * 100)}%</span>
        <button onClick={() => setZoom((z) => Math.min(1.6, z + 0.1))} className="w-8 h-8 rounded-lg bg-slate2 border border-slate3">+</button>
      </div>
      <div className="card rounded-2xl p-2 overflow-auto">
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: W * zoom, height: H * zoom, minWidth: "100%" }}>
          <defs>
            <marker id="arr" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth">
              <path d="M0,0 L8,3 L0,6 Z" fill="#64748B" />
            </marker>
          </defs>
          {lanes.map(([k, label, c], i) => (
            <g key={k}>
              <rect x="120" y={laneY[k] - 20} width={W - 130} height="90" fill={i % 2 ? "rgba(30,41,59,0.25)" : "rgba(30,41,59,0.45)"} stroke="#334155" />
              <rect x="0" y={laneY[k] - 20} width="120" height="90" fill={c + "22"} stroke="#334155" />
              <text x="60" y={laneY[k] + 28} textAnchor="middle" fill={c} fontSize="10" fontWeight="700">
                {label.length > 16 ? label.split(" ").map((w, wi) => <tspan key={wi} x="60" dy={wi === 0 ? 0 : 11}>{w}</tspan>) : label}
              </text>
            </g>
          ))}

          <Arrow x1={p.intake.x + 58} y1={p.intake.y} x2={p.coverage_verify.x - 58} y2={p.coverage_verify.y} />
          <Arrow x1={p.coverage_verify.x + 58} y1={p.coverage_verify.y} x2={gw[1].x - 30} y2={gw[1].y} />
          <Arrow x1={gw[1].x + 30} y1={gw[1].y} x2={p.fraud_screen.x - 58} y2={p.fraud_screen.y} color="#22C55E" />
          <Arrow x1={p.fraud_screen.x + 58} y1={p.fraud_screen.y} x2={gw[2].x - 30} y2={gw[2].y} />
          <Arrow x1={gw[2].x + 30} y1={gw[2].y} x2={p.estimate.x - 58} y2={p.estimate.y} color="#22C55E" />
          <Arrow x1={p.estimate.x + 58} y1={p.estimate.y} x2={gw[3].x - 30} y2={gw[3].y} />
          <Arrow x1={gw[3].x + 30} y1={gw[3].y} x2={p.estimator_review.x - 58} y2={p.estimator_review.y} color="#22C55E" />
          <Arrow x1={p.estimator_review.x + 58} y1={p.estimator_review.y} x2={gw[4].x - 30} y2={gw[4].y} />
          <Arrow x1={gw[4].x + 30} y1={gw[4].y} x2={p.present_estimate.x - 58} y2={p.present_estimate.y} color="#22C55E" />
          <Arrow x1={p.present_estimate.x + 58} y1={p.present_estimate.y} x2={gw[5].x - 30} y2={gw[5].y} />
          <Arrow x1={gw[5].x + 30} y1={gw[5].y} x2={p.payment.x - 58} y2={p.payment.y} color="#22C55E" />
          <Arrow x1={p.payment.x + 58} y1={p.payment.y} x2={p.supplement.x - 58} y2={p.supplement.y} />
          <Arrow x1={p.supplement.x + 58} y1={p.supplement.y} x2={gw[6].x - 30} y2={gw[6].y} />
          <Arrow x1={gw[6].x + 30} y1={gw[6].y} x2={p.closure.x - 58} y2={p.closure.y} color="#22C55E" />
          <Arrow x1={p.closure.x + 58} y1={p.closure.y} x2={ends[3].x - 26} y2={ends[3].y} color="#22C55E" />

          <Arrow x1={gw[1].x} y1={gw[1].y - 26} x2={ends[0].x} y2={ends[0].y + 26} color="#EF4444" dashed />
          <Arrow x1={gw[2].x} y1={gw[2].y - 26} x2={ends[1].x} y2={ends[1].y + 26} color="#F59E0B" dashed />
          <Arrow x1={gw[4].x} y1={gw[4].y - 26} x2={ends[2].x} y2={ends[2].y + 26} color="#F59E0B" dashed />
          <Arrow x1={gw[5].x} y1={gw[5].y + 26} x2={p.supplement.x} y2={p.supplement.y - 26} color="#F59E0B" dashed />
          <Arrow x1={p.supplement.x} y1={p.supplement.y + 26} x2={p.supplement.x} y2={laneY.bodyshop - 20} color="#94A3B8" dashed />

          {Object.values(place).map((pp, i) => <Node key={i} p={pp} />)}

          <g style={{ cursor: "pointer" }} onClick={() => onSelect({ type: "node", data: { name: "Body Shop", pool: "bodyshop", lane: "Body Shop", type: "message", desc: "Collapsed pool. Repairs the vehicle and raises supplement requests via message exchange." } })}>
            <rect x={p.supplement.x - 58} y={laneY.bodyshop - 6} width="116" height="48" rx="10" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
            <text x={p.supplement.x} y={laneY.bodyshop + 16} textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="700">✉️ Body Shop</text>
            <text x={p.supplement.x} y={laneY.bodyshop + 30} textAnchor="middle" fill="#94A3B8" fontSize="8">supplement msg</text>
          </g>

          <g style={{ cursor: "pointer" }} onClick={() => onSelect({ type: "node", data: { name: "Renata (Customer)", pool: "customer", lane: "Customer", type: "human", desc: "The policyholder. Reports the incident, uploads photos, accepts the estimate and chooses payment method." } })}>
            <circle cx="60" cy={laneY.customer + 20} r="24" fill="#0F172A" stroke="#A855F7" strokeWidth="3" />
            <text x="60" y={laneY.customer + 26} textAnchor="middle" fontSize="16">👩</text>
          </g>
          <Arrow x1="84" y1={laneY.customer + 20} x2={p.intake.x} y2={p.intake.y - 26} color="#A855F7" dashed />

          {Object.entries(gw).map(([id, g]) => (
            <GatewayNode key={id} x={g.x} y={g.y} id={parseInt(id)} onClick={() => onSelect({ type: "gateway", data: { id: parseInt(id), ...GATEWAYS[id] } })} />
          ))}
          {ends.map((e, i) => <End key={i} e={e} />)}
        </svg>
      </div>
    </div>
  );
}
