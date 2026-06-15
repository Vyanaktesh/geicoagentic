# GEICO Auto Damage Claim — AI Process Simulator

An interactive, AI-guided simulation of GEICO's end-to-end auto damage claim process, built for the **CIS 8010** team project. It models the full claim lifecycle as a BPMN process — pools, swim lanes, six XOR gateways and four end states — and drives it with a **LangGraph** conversational agent.

There are **two ways to run it**, depending on what you need:

| | What it is | When to use it |
|---|---|---|
| **A. Single-file demo** | `geico-claim-simulator.html` — a self-contained React app, no install, no backend. | Live class demo. Double-click and present in 5 seconds. |
| **B. Full stack** | `frontend/` (React + Vite) + `backend/` (FastAPI + LangGraph + Claude). | Satisfies the rubric's *compulsory LangGraph AI layer*. Runs two local servers. |

Both are built from the **same process model** in `NARRATIVE.md`, so they behave identically.

---

## A. Single-file demo (zero setup)

Just open **`geico-claim-simulator.html`** in any modern browser (Chrome/Edge/Firefox).
Needs internet the first time (loads React + Tailwind from a CDN).

What you can do:
- **File a Claim** — chat with the Claims Assistant; the live BPMN tracker lights up step by step.
- **Demo Mode** — one click auto-runs the full happy path (~30s).
- **Scenario panel (⚙)** — flip toggles to steer the claim into any of the four end states.
- **Claim Status** — timeline, metrics, payment-method timer, supplement sub-process, Moments of Truth/Struggle.
- **Process Explorer** — full zoomable BPMN map; click any node, gateway, or end state to inspect it.

---

## B. Full stack (LangGraph + FastAPI + React)

### 1. Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate     # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env          # add your ANTHROPIC_API_KEY
uvicorn main:app --reload --port 8000
```

API docs: <http://localhost:8000/docs>

> **No API key?** The agent still runs. Each node falls back to deterministic,
> in-character text, so the graph, routing and PDF export all work offline — you
> just don't get Claude-generated phrasing. Set `ANTHROPIC_API_KEY` to enable
> `claude-sonnet-4-6` for the conversational responses.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173  (proxies /api to :8000)
```

---

## Architecture

```
Customer (Renata)  →  GEICO  →  Body Shop
                       ├─ Claims Assistant        (⚙ automated intake)
                       ├─ Intake & Triage System  (⚙ coverage + fraud)
                       ├─ Photo Estimate System    (⚙ estimate)
                       ├─ Damage Estimator Joaquin  (📋 manual review)
                       ├─ Claims Adjuster Adaeze    (📋 disputes + supplements)
                       └─ Payments System           (⚙ payouts)
```

### The LangGraph agent (`backend/agent/`)

A real `StateGraph` (`graph.py`) with one node per performer/system
(`nodes.py`), a `TypedDict` state (`state.py`) and per-node system prompts
(`prompts.py`). The six XOR gateways are implemented as **conditional edges**:

| Gateway | Node | Yes / No |
|---|---|---|
| 1 Coverage valid? | `coverage_verify` | continue / **denied → END** |
| 2 Fraud flagged? | `fraud_screen` | **SIU → END** / continue |
| 3 Photos sufficient? | `estimate` | continue / in-person inspection |
| 4 Total loss? | `estimator_review` | **total-loss → END** / continue |
| 5 Estimate accepted? | `present_estimate` | payment / adjuster re-review |
| 6 Supplement approved? | `supplement` | pay shop / notify + dispute |

A dependency-free fallback executor (`run_fallback`) runs the same graph when
`langgraph` isn't installed, so the project is always gradable.

### End states

❌ Denied · 🔍 Referred to SIU · 🚗 Total Loss · ✅ Repair Claim Closed (main path)

### Key figures (used verbatim everywhere)

Deductible **$500** · Estimate **$2,340** · Net payment **$1,840** · Supplement **$410**

---

## API endpoints

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/claim/start` | start a session → `claim_id` |
| POST | `/api/claim/{id}/message` | walk the FNOL turn loop; on completion returns the node-by-node trace |
| GET | `/api/claim/{id}/state` | current graph state |
| POST | `/api/claim/{id}/simulate-supplement` | trigger the supplement sub-process |
| GET | `/api/claim/{id}/summary` | full claim summary |
| WS | `/api/claim/{id}/ws` | streamed node transitions (paced for the animated UI) |
| POST | `/api/export/pdf` | reportlab PDF summary of the walkthrough |

---

## Project layout

```
geicoprj/
├── geico-claim-simulator.html   # A) single-file demo
├── NARRATIVE.md                 # the process narrative (source of truth)
├── README.md
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── agent/  (graph.py, nodes.py, state.py, prompts.py, fnol.py)
│   ├── routers/  (claim.py, export.py)
│   └── services/  (pdf_generator.py)
└── frontend/
    ├── package.json, vite.config.js, tailwind.config.js
    └── src/
        ├── App.jsx, main.jsx, process.js, api.js
        ├── components/  (ProcessDiagram, ClaimChat, ClaimTracker, Dashboard,
        │                 GatewayNode, MomentBadge, SupplementFlow)
        ├── pages/  (Home, FileClaim, ClaimStatus, ProcessExplorer)
        └── hooks/  (useClaimAgent, useProcessState)
```

*Simulation for academic purposes only — not affiliated with or endorsed by GEICO.*
