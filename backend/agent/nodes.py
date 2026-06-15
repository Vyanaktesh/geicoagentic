"""LangGraph nodes — one per GEICO performer/system.

Each node mutates the ClaimState and returns a partial update dict (LangGraph
merges it). Conversational text is produced by Claude when ANTHROPIC_API_KEY is
available, otherwise by a deterministic fallback so the graph is always runnable.
"""
from __future__ import annotations

import os
from typing import Optional

from .state import ClaimState, FIGURES
from . import prompts

# ---- Optional Anthropic client -------------------------------------------------
_client = None


def _get_client():
    global _client
    if _client is not None:
        return _client
    key = os.getenv("ANTHROPIC_API_KEY")
    if not key:
        return None
    try:
        import anthropic
        _client = anthropic.Anthropic(api_key=key)
        return _client
    except Exception:
        return None


MODEL = os.getenv("CLAUDE_MODEL", "claude-sonnet-4-6")


def _say(system: str, context: str, fallback: str) -> str:
    """Generate a node message via Claude, or return the deterministic fallback."""
    client = _get_client()
    if client is None:
        return fallback
    try:
        resp = client.messages.create(
            model=MODEL,
            max_tokens=220,
            system=system,
            messages=[{"role": "user", "content": context}],
        )
        return resp.content[0].text.strip()
    except Exception:
        return fallback


def _bot(text: str) -> dict:
    return {"role": "assistant", "content": text}


# ---- Nodes ---------------------------------------------------------------------

def intake_node(state: ClaimState) -> dict:
    """Claims Assistant — FNOL intake (assumed complete when the graph runs;
    the conversational collection happens turn-by-turn in the router)."""
    fnol = state.get("fnol", {})
    text = _say(
        prompts.INTAKE_SYSTEM,
        f"FNOL details collected: {fnol}. Confirm receipt and that you're submitting to triage.",
        "Thanks — your photos and details are received. Submitting your claim to intake & triage now.",
    )
    return {
        "current_node": "coverage_verify",
        "messages": [_bot(text)],
        "moments_of_truth": [{"node": "intake", "label": "Filing the claim", "kind": "truth"}],
    }


def coverage_verify_node(state: ClaimState) -> dict:
    valid = state.get("coverage_valid", True)
    if valid:
        text = _say(prompts.COVERAGE_SYSTEM, "Policy active, loss covered.",
                    "Coverage verified — your policy is active and this loss is covered. Continuing.")
        return {"current_node": "fraud_screen", "messages": [_bot(text)]}
    text = _say(prompts.COVERAGE_SYSTEM, "Policy not in force / loss not covered.",
                "Unfortunately this loss is not covered under your policy. A denial letter will be issued and the claim closed.")
    return {"current_node": "END", "end_state": "denied", "messages": [_bot(text)]}


def fraud_screen_node(state: ClaimState) -> dict:
    flagged = state.get("fraud_flagged", False)
    if not flagged:
        text = _say(prompts.FRAUD_SYSTEM, "No fraud indicators.",
                    "Fraud screening complete — no indicators raised. Continuing to estimate.")
        return {"current_node": "estimate", "messages": [_bot(text)]}
    text = _say(prompts.FRAUD_SYSTEM, "Fraud indicators present.",
                "This claim has been flagged and referred to our Special Investigations Unit (SIU) while we review.")
    return {"current_node": "END", "end_state": "siu", "messages": [_bot(text)]}


def estimate_node(state: ClaimState) -> dict:
    sufficient = state.get("photos_sufficient", True)
    amount = FIGURES["estimate_amount"]
    if sufficient:
        text = _say(prompts.ESTIMATE_SYSTEM, f"Photos clear; estimate ${amount:.0f}.",
                    f"Your photos were clear. The Photo Estimate System generated a repair estimate of ${amount:,.0f}. Continuing to estimator review.")
    else:
        text = _say(prompts.ESTIMATE_SYSTEM, "Photos insufficient; schedule in-person.",
                    "Your photos were insufficient for an automated estimate — we're routing you to Joaquin for an in-person inspection.")
    return {"current_node": "estimator_review", "estimate_amount": amount, "messages": [_bot(text)]}


def estimator_review_node(state: ClaimState) -> dict:
    total = state.get("total_loss", False)
    amount = state.get("estimate_amount", FIGURES["estimate_amount"])
    if total:
        text = _say(prompts.ESTIMATOR_SYSTEM, "Repair cost exceeds total-loss threshold.",
                    "I've reviewed the damage — repair costs exceed the total-loss threshold, so we'll move you onto a total-loss settlement.")
        return {"current_node": "END", "end_state": "total_loss", "messages": [_bot(text)]}
    text = _say(prompts.ESTIMATOR_SYSTEM, f"Confirmed estimate ${amount:.0f}; repairable.",
                f"I've confirmed the estimate at ${amount:,.0f} and the vehicle is repairable. Sending the estimate to you now.")
    return {"current_node": "present_estimate", "messages": [_bot(text)]}


def present_estimate_node(state: ClaimState) -> dict:
    amount = state.get("estimate_amount", FIGURES["estimate_amount"])
    deductible = state.get("deductible", FIGURES["deductible"])
    net = amount - deductible
    accepted = state.get("estimate_accepted", True)
    if accepted:
        text = _say(prompts.PRESENT_SYSTEM,
                    f"Estimate ${amount:.0f}, deductible ${deductible:.0f}, net ${net:.0f}; accepted.",
                    f"Here is your estimate: ${amount:,.0f} less your ${deductible:,.0f} deductible = a net payment of ${net:,.0f}. You've accepted — processing payment.")
    else:
        text = _say(prompts.PRESENT_SYSTEM,
                    "Customer disputed; route to adjuster; resolved and accepted.",
                    "You disputed the estimate, so Adaeze re-reviewed it. The revised estimate has been accepted — processing payment.")
    return {
        "current_node": "payment",
        "net_payment": net,
        "messages": [_bot(text)],
        "moments_of_truth": [{"node": "present_estimate", "label": "Receiving the estimate", "kind": "truth"}],
    }


def payment_node(state: ClaimState) -> dict:
    net = state.get("net_payment", FIGURES["net_payment"])
    method = state.get("payment_method", "deposit")
    timing = "1–2 business days" if method == "deposit" else "5–7 business days"
    label = "direct deposit" if method == "deposit" else "mailed check"
    text = _say(prompts.PAYMENT_SYSTEM, f"Net ${net:.0f} via {label} ({timing}).",
                f"Payment of ${net:,.0f} has been issued via {label} — expect it in {timing}.")
    return {
        "current_node": "closure",
        "messages": [_bot(text)],
        "moments_of_truth": [{"node": "payment", "label": "Getting paid", "kind": "truth"}],
    }


def supplement_node(state: ClaimState) -> dict:
    """Supplement sub-process — only reached when supplement_requested is True."""
    approved = state.get("supplement_approved", True)
    amount = FIGURES["supplement_amount"]
    if approved:
        text = _say(prompts.SUPPLEMENT_SYSTEM, f"Hidden damage; approve ${amount:.0f}; pay shop.",
                    f"The shop found hidden frame damage. I've reviewed and approved a ${amount:,.0f} supplement, paid directly to the shop.")
        return {"current_node": "closure", "supplement_amount": amount, "supplement_approved": True,
                "messages": [_bot(text)],
                "moments_of_truth": [{"node": "supplement", "label": "No status update while car sits disassembled", "kind": "struggle"}]}
    text = _say(prompts.SUPPLEMENT_SYSTEM, f"Supplement ${amount:.0f} denied.",
                f"I've reviewed the ${amount:,.0f} supplement and it's denied; the shop has been notified with a dispute option.")
    return {"current_node": "closure", "supplement_approved": False, "messages": [_bot(text)]}


def closure_node(state: ClaimState) -> dict:
    text = _say(prompts.CLOSURE_SYSTEM, "Repair complete, shop paid, claim closed.",
                "Your repair is complete and the claim is now closed. Thank you for choosing GEICO.")
    return {"current_node": "END", "end_state": "closed", "messages": [_bot(text)]}
