"""Claim REST + WebSocket router."""
from __future__ import annotations

import asyncio
import random
import time

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, HTTPException
from pydantic import BaseModel

from agent.state import new_state
from agent.graph import run_fallback
from agent.fnol import FNOL_QUESTIONS

router = APIRouter(prefix="/api/claim", tags=["claim"])

# In-memory session store (swap for Redis/DB in production).
SESSIONS: dict[str, dict] = {}


def _new_id() -> str:
    return "GE-" + str(random.randint(100000, 999999))


class StartReq(BaseModel):
    scenario: dict | None = None


class MessageReq(BaseModel):
    message: str


@router.post("/start")
def start_claim(req: StartReq):
    cid = _new_id()
    state = new_state(cid, req.scenario)
    SESSIONS[cid] = {
        "state": state,
        "fnol_index": 0,           # which question we're on
        "phase": "intake",         # intake | processing | done
    }
    return {
        "claim_id": cid,
        "assistant": FNOL_QUESTIONS[0]["q"],
        "fnol_total": len(FNOL_QUESTIONS),
    }


@router.post("/{cid}/message")
def message(cid: str, req: MessageReq):
    """Walk the FNOL turn loop. When FNOL is complete, run the graph and return
    the full node-by-node transition trace + end state."""
    sess = SESSIONS.get(cid)
    if not sess:
        raise HTTPException(404, "claim not found")
    if sess["phase"] != "intake":
        raise HTTPException(400, "claim already submitted")

    idx = sess["fnol_index"]
    q = FNOL_QUESTIONS[idx]
    sess["state"]["fnol"][q["key"]] = req.message
    idx += 1
    sess["fnol_index"] = idx

    if idx < len(FNOL_QUESTIONS):
        return {"done": False, "assistant": FNOL_QUESTIONS[idx]["q"],
                "fnol_index": idx, "upload": FNOL_QUESTIONS[idx].get("upload", False)}

    # FNOL complete -> run the graph
    sess["phase"] = "done"
    trace = []
    for node, update in run_fallback(sess["state"]):
        trace.append({
            "node": node,
            "current_node": sess["state"].get("current_node"),
            "messages": update.get("messages", []),
            "end_state": sess["state"].get("end_state"),
        })
    return {"done": True, "trace": trace, "state": _public_state(sess["state"])}


@router.get("/{cid}/state")
def get_state(cid: str):
    sess = SESSIONS.get(cid)
    if not sess:
        raise HTTPException(404, "claim not found")
    return {"phase": sess["phase"], "fnol_index": sess["fnol_index"],
            "state": _public_state(sess["state"])}


class SupplementReq(BaseModel):
    approved: bool = True


@router.post("/{cid}/simulate-supplement")
def simulate_supplement(cid: str, req: SupplementReq):
    sess = SESSIONS.get(cid)
    if not sess:
        raise HTTPException(404, "claim not found")
    st = sess["state"]
    if st.get("end_state") != "closed":
        raise HTTPException(400, "supplement only applies to a closed repair claim")
    st["supplement_requested"] = True
    st["supplement_approved"] = req.approved
    from agent import nodes
    update = nodes.supplement_node(st)
    for k, v in update.items():
        if k in ("messages", "moments_of_truth"):
            st[k] = st.get(k, []) + v
        else:
            st[k] = v
    return {"messages": update.get("messages", []), "state": _public_state(st)}


@router.get("/{cid}/summary")
def summary(cid: str):
    sess = SESSIONS.get(cid)
    if not sess:
        raise HTTPException(404, "claim not found")
    return _public_state(sess["state"])


def _public_state(st: dict) -> dict:
    """Strip internals for the client."""
    keys = ["claim_id", "current_node", "fnol", "coverage_valid", "fraud_flagged",
            "photos_sufficient", "total_loss", "estimate_accepted",
            "supplement_requested", "supplement_approved", "estimate_amount",
            "deductible", "net_payment", "supplement_amount", "payment_method",
            "end_state", "moments_of_truth", "messages"]
    return {k: st.get(k) for k in keys}


# ---- WebSocket: stream node transitions with delays ---------------------------

@router.websocket("/{cid}/ws")
async def ws_stream(websocket: WebSocket, cid: str):
    await websocket.accept()
    sess = SESSIONS.get(cid)
    if not sess:
        await websocket.send_json({"type": "error", "message": "claim not found"})
        await websocket.close()
        return
    try:
        # If still intaking, just echo state; the real-time stream is the graph run.
        for node, update in run_fallback(sess["state"]):
            await websocket.send_json({
                "type": "node",
                "node": node,
                "messages": update.get("messages", []),
                "end_state": sess["state"].get("end_state"),
            })
            await asyncio.sleep(1.0)  # paced for the animated UI
        await websocket.send_json({"type": "done", "state": _public_state(sess["state"])})
    except WebSocketDisconnect:
        pass
    finally:
        await websocket.close()
