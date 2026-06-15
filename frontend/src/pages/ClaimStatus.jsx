import { useNavigate } from "react-router-dom";
import Dashboard from "../components/Dashboard";
import { api } from "../api";

export default function ClaimStatus({ claim }) {
  const nav = useNavigate();

  if (!claim || claim.end_state !== "closed") {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">📄</div>
        <h2 className="text-2xl font-bold mb-2">No closed claim yet</h2>
        <p className="text-slate-400 mb-6">The dashboard shows detailed status for a closed repair claim. File a claim on the happy path to populate it.</p>
        <button onClick={() => nav("/file")} className="px-5 py-2.5 rounded-xl bg-brand hover:bg-blue-500 font-semibold text-white">File a Claim →</button>
      </div>
    );
  }

  return (
    <Dashboard
      claim={claim}
      onSimulateSupplement={() => claim.claim_id && api.simulateSupplement(claim.claim_id, true).catch(() => {})}
      onExport={() => api.exportPdf(claim).catch(() => alert("Start the backend to export a PDF."))}
    />
  );
}
