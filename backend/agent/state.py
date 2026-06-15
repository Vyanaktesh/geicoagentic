"""TypedDict state for the GEICO Auto Damage Claim LangGraph agent."""
from __future__ import annotations

from typing import TypedDict, Optional, Annotated
import operator


class Message(TypedDict):
    role: str          # "assistant" | "user" | "system"
    content: str


class Moment(TypedDict):
    node: str
    label: str
    kind: str          # "truth" | "struggle"


class ClaimState(TypedDict, total=False):
    """The full state threaded through the LangGraph StateGraph.

    `messages` uses an additive reducer so each node can append without
    clobbering prior turns.
    """
    messages: Annotated[list[Message], operator.add]
    claim_id: str
    current_node: str

    # --- FNOL data collected by the intake node ---
    fnol: dict          # what / when / where / injuries / other_vehicle /
                        # drivable / damage / areas / estimate_method

    # --- gateway decision flags (None until evaluated) ---
    coverage_valid: Optional[bool]
    fraud_flagged: Optional[bool]
    photos_sufficient: Optional[bool]
    total_loss: Optional[bool]
    estimate_accepted: Optional[bool]
    supplement_requested: Optional[bool]
    supplement_approved: Optional[bool]

    # --- figures (match the narrative exactly) ---
    estimate_amount: Optional[float]
    deductible: Optional[float]
    net_payment: Optional[float]
    supplement_amount: Optional[float]
    payment_method: Optional[str]      # "deposit" | "check"

    # --- routing / outcome ---
    end_state: Optional[str]           # "denied" | "siu" | "total_loss" | "closed"
    moments_of_truth: Annotated[list[Moment], operator.add]


# Canonical figures from the narrative — imported by nodes & routers.
FIGURES = {
    "estimate_amount": 2340.0,
    "deductible": 500.0,
    "net_payment": 1840.0,
    "supplement_amount": 410.0,
}


def new_state(claim_id: str, scenario: dict | None = None) -> ClaimState:
    """Initialize a fresh claim state. `scenario` overrides the default
    happy-path gateway flags for demo/testing."""
    scenario = scenario or {}
    return {
        "messages": [],
        "claim_id": claim_id,
        "current_node": "intake",
        "fnol": {},
        "coverage_valid": scenario.get("coverage_valid", True),
        "fraud_flagged": scenario.get("fraud_flagged", False),
        "photos_sufficient": scenario.get("photos_sufficient", True),
        "total_loss": scenario.get("total_loss", False),
        "estimate_accepted": scenario.get("estimate_accepted", True),
        "supplement_requested": False,
        "supplement_approved": None,
        "estimate_amount": None,
        "deductible": FIGURES["deductible"],
        "net_payment": None,
        "supplement_amount": None,
        "payment_method": scenario.get("payment_method", "deposit"),
        "end_state": None,
        "moments_of_truth": [],
    }
