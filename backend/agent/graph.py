"""LangGraph StateGraph wiring the GEICO claim process.

Nodes map 1:1 to GEICO performers/systems. The six XOR gateways from the
narrative are implemented as conditional edges.

If `langgraph` is installed, a real compiled StateGraph is used. A lightweight
deterministic fallback executor is provided so the graph still runs (and can be
graded/tested) in environments without the dependency.
"""
from __future__ import annotations

from .state import ClaimState, new_state
from . import nodes

# ---- gateway routers (conditional edges) --------------------------------------

def route_coverage(state: ClaimState) -> str:
    return "fraud_screen" if state.get("coverage_valid", True) else "END"

def route_fraud(state: ClaimState) -> str:
    return "END" if state.get("fraud_flagged", False) else "estimate"

def route_estimate(state: ClaimState) -> str:
    # sufficient or not, we always continue to estimator review (in-person path
    # is handled inside the estimate/estimator nodes); kept explicit for clarity.
    return "estimator_review"

def route_estimator(state: ClaimState) -> str:
    return "END" if state.get("total_loss", False) else "present_estimate"

def route_present(state: ClaimState) -> str:
    # accepted -> payment; disputed -> adjuster re-review then payment.
    # Both resolve to payment in this model (re-review handled in the node text).
    return "payment"

def route_payment(state: ClaimState) -> str:
    return "supplement" if state.get("supplement_requested", False) else "closure"

def route_supplement(state: ClaimState) -> str:
    return "closure"


# ---- real LangGraph build ------------------------------------------------------

def build_graph():
    """Compile and return a real LangGraph app, or None if langgraph is absent."""
    try:
        from langgraph.graph import StateGraph, END
    except Exception:
        return None

    g = StateGraph(ClaimState)
    g.add_node("intake", nodes.intake_node)
    g.add_node("coverage_verify", nodes.coverage_verify_node)
    g.add_node("fraud_screen", nodes.fraud_screen_node)
    g.add_node("estimate", nodes.estimate_node)
    g.add_node("estimator_review", nodes.estimator_review_node)
    g.add_node("present_estimate", nodes.present_estimate_node)
    g.add_node("payment", nodes.payment_node)
    g.add_node("supplement", nodes.supplement_node)
    g.add_node("closure", nodes.closure_node)

    g.set_entry_point("intake")
    g.add_edge("intake", "coverage_verify")

    # Gateway 1 — coverage valid?
    g.add_conditional_edges("coverage_verify", route_coverage,
                            {"fraud_screen": "fraud_screen", "END": END})
    # Gateway 2 — fraud flag raised?
    g.add_conditional_edges("fraud_screen", route_fraud,
                            {"estimate": "estimate", "END": END})
    # Gateway 3 — photos sufficient? (both continue to estimator_review)
    g.add_conditional_edges("estimate", route_estimate,
                            {"estimator_review": "estimator_review"})
    # Gateway 4 — total loss?
    g.add_conditional_edges("estimator_review", route_estimator,
                            {"present_estimate": "present_estimate", "END": END})
    # Gateway 5 — estimate accepted / disputed?
    g.add_conditional_edges("present_estimate", route_present,
                            {"payment": "payment"})
    # supplement requested? (sub-process)
    g.add_conditional_edges("payment", route_payment,
                            {"supplement": "supplement", "closure": "closure"})
    # Gateway 6 — supplement approved / denied? (both lead to closure)
    g.add_conditional_edges("supplement", route_supplement,
                            {"closure": "closure"})
    g.add_edge("closure", END)

    return g.compile()


# ---- deterministic fallback executor ------------------------------------------

_NODE_FNS = {
    "intake": nodes.intake_node,
    "coverage_verify": nodes.coverage_verify_node,
    "fraud_screen": nodes.fraud_screen_node,
    "estimate": nodes.estimate_node,
    "estimator_review": nodes.estimator_review_node,
    "present_estimate": nodes.present_estimate_node,
    "payment": nodes.payment_node,
    "supplement": nodes.supplement_node,
    "closure": nodes.closure_node,
}

_ROUTERS = {
    "intake": lambda s: "coverage_verify",
    "coverage_verify": route_coverage,
    "fraud_screen": route_fraud,
    "estimate": route_estimate,
    "estimator_review": route_estimator,
    "present_estimate": route_present,
    "payment": route_payment,
    "supplement": route_supplement,
    "closure": lambda s: "END",
}


def run_fallback(state: ClaimState):
    """Iterate the graph manually, yielding (node_name, partial_update)."""
    node = "intake"
    while node and node != "END":
        update = _NODE_FNS[node](state)
        # merge update into state (mimic LangGraph reducers)
        for k, v in update.items():
            if k in ("messages", "moments_of_truth") and isinstance(v, list):
                state[k] = state.get(k, []) + v
            else:
                state[k] = v
        yield node, update
        if state.get("end_state"):
            break
        node = _ROUTERS[node](state)


def run_claim(scenario: dict | None = None, claim_id: str = "GE-TEST", stream: bool = False):
    """Run a full claim. Returns final state; if stream=True, returns a generator
    of (node, update) tuples instead (uses the fallback executor for streaming)."""
    state = new_state(claim_id, scenario)
    app = build_graph()

    if stream or app is None:
        gen = run_fallback(state)
        if stream:
            return gen
        for _ in gen:
            pass
        return state

    # real LangGraph invoke
    final = app.invoke(state)
    return final
