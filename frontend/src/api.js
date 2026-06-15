// REST client for the FastAPI backend. Vite proxies /api to :8000 in dev.

const base = "";

async function jpost(url, body) {
  const r = await fetch(base + url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body || {}),
  });
  if (!r.ok) throw new Error(`${url} → ${r.status}`);
  return r.json();
}

export const api = {
  startClaim: (scenario) => jpost("/api/claim/start", { scenario }),
  sendMessage: (id, message) => jpost(`/api/claim/${id}/message`, { message }),
  getState: (id) => fetch(`/api/claim/${id}/state`).then((r) => r.json()),
  simulateSupplement: (id, approved = true) =>
    jpost(`/api/claim/${id}/simulate-supplement`, { approved }),
  getSummary: (id) => fetch(`/api/claim/${id}/summary`).then((r) => r.json()),
  exportPdf: async (state) => {
    const r = await fetch("/api/export/pdf", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ state }),
    });
    const blob = await r.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `claim_${state.claim_id || "summary"}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  },
};
