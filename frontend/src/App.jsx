import { useState } from "react";
import { Routes, Route, NavLink, useNavigate } from "react-router-dom";
import Home from "./pages/Home";
import FileClaim from "./pages/FileClaim";
import ClaimStatus from "./pages/ClaimStatus";
import ProcessExplorer from "./pages/ProcessExplorer";
import { DEFAULT_SCENARIO } from "./process";

function Nav({ hasClaim }) {
  const nav = useNavigate();
  const tabs = [
    ["/", "Home"],
    ["/file", "File a Claim"],
    ["/status", "Claim Status"],
    ["/explorer", "Process Explorer"],
  ];
  return (
    <div className="sticky top-0 z-50 backdrop-blur bg-navy/80 border-b border-slate3">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => nav("/")}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand to-cust grid place-items-center font-black text-white">G</div>
          <span className="font-bold tracking-tight">GEICO <span className="text-slate-400 font-normal">Claim Simulator</span></span>
        </div>
        <div className="flex items-center gap-1">
          {tabs.map(([to, l]) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                "px-3 py-1.5 rounded-lg text-sm font-medium transition " +
                (isActive ? "bg-brand text-white" : "text-slate-300 hover:bg-slate2") +
                (to === "/status" && !hasClaim ? " opacity-40 pointer-events-none" : "")
              }
            >
              {l}
            </NavLink>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [scenario, setScenario] = useState({ ...DEFAULT_SCENARIO });
  const [claim, setClaim] = useState(null);
  const hasClaim = !!(claim && claim.end_state === "closed");

  return (
    <div className="min-h-screen">
      <Nav hasClaim={hasClaim} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/file" element={<FileClaim scenario={scenario} setScenario={setScenario} setClaim={setClaim} />} />
        <Route path="/status" element={<ClaimStatus claim={claim} />} />
        <Route path="/explorer" element={<ProcessExplorer />} />
      </Routes>
      <div className="text-center text-xs text-slate-600 py-6">
        GEICO Auto Damage Claim — AI Process Simulator · CIS 8010 · simulation only, not affiliated with GEICO
      </div>
    </div>
  );
}
