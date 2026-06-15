"""PDF export router."""
from __future__ import annotations

from fastapi import APIRouter, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel

from services.pdf_generator import build_pdf
from routers.claim import SESSIONS, _public_state

router = APIRouter(prefix="/api/export", tags=["export"])


class ExportReq(BaseModel):
    claim_id: str | None = None
    state: dict | None = None   # allow passing a state directly (frontend-driven)


@router.post("/pdf")
def export_pdf(req: ExportReq):
    state = req.state
    if state is None and req.claim_id:
        sess = SESSIONS.get(req.claim_id)
        if not sess:
            raise HTTPException(404, "claim not found")
        state = _public_state(sess["state"])
    if state is None:
        raise HTTPException(400, "provide claim_id or state")
    pdf = build_pdf(state)
    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="claim_{state.get("claim_id","summary")}.pdf"'},
    )
