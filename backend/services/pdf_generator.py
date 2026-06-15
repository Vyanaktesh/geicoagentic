"""Generate a PDF summary of a claim walkthrough using reportlab."""
from __future__ import annotations

import io
from datetime import datetime

from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
)

NAVY = colors.HexColor("#0F172A")
BLUE = colors.HexColor("#3B82F6")
AMBER = colors.HexColor("#F59E0B")

END_LABELS = {
    "denied": "Claim Denied (coverage failure)",
    "siu": "Referred to Special Investigations Unit",
    "total_loss": "Total Loss Settlement",
    "closed": "Repair Claim Closed",
}


def build_pdf(state: dict) -> bytes:
    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=letter,
                            topMargin=0.7 * inch, bottomMargin=0.7 * inch)
    styles = getSampleStyleSheet()
    h = ParagraphStyle("h", parent=styles["Title"], textColor=BLUE, fontSize=20)
    sub = ParagraphStyle("sub", parent=styles["Normal"], textColor=colors.grey, fontSize=10)
    sec = ParagraphStyle("sec", parent=styles["Heading2"], textColor=NAVY, fontSize=13, spaceBefore=12)
    body = styles["Normal"]

    el = []
    el.append(Paragraph("GEICO Auto Damage Claim — Summary", h))
    el.append(Paragraph(f"Claim {state.get('claim_id','—')} · generated {datetime.now():%Y-%m-%d %H:%M}", sub))
    el.append(Spacer(1, 10))

    end = state.get("end_state")
    el.append(Paragraph("Outcome", sec))
    el.append(Paragraph(END_LABELS.get(end, str(end)), body))

    # figures table
    el.append(Paragraph("Figures", sec))
    rows = [
        ["Repair estimate", _money(state.get("estimate_amount"))],
        ["Deductible", _money(state.get("deductible"))],
        ["Net payment", _money(state.get("net_payment"))],
        ["Supplement", _money(state.get("supplement_amount"))],
        ["Payment method", state.get("payment_method") or "—"],
    ]
    t = Table(rows, colWidths=[2.2 * inch, 2.2 * inch])
    t.setStyle(TableStyle([
        ("GRID", (0, 0), (-1, -1), 0.5, colors.lightgrey),
        ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#F1F5F9")),
        ("FONTSIZE", (0, 0), (-1, -1), 10),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    el.append(t)

    # gateway decisions
    el.append(Paragraph("Gateway decisions", sec))
    gw = [
        ["G1 Coverage valid?", _yn(state.get("coverage_valid"))],
        ["G2 Fraud flagged?", _yn(state.get("fraud_flagged"))],
        ["G3 Photos sufficient?", _yn(state.get("photos_sufficient"))],
        ["G4 Total loss?", _yn(state.get("total_loss"))],
        ["G5 Estimate accepted?", _yn(state.get("estimate_accepted"))],
        ["G6 Supplement approved?", _yn(state.get("supplement_approved"))],
    ]
    t2 = Table(gw, colWidths=[2.6 * inch, 1.8 * inch])
    t2.setStyle(TableStyle([
        ("GRID", (0, 0), (-1, -1), 0.5, colors.lightgrey),
        ("FONTSIZE", (0, 0), (-1, -1), 10),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    el.append(t2)

    # FNOL captured
    fnol = state.get("fnol") or {}
    if fnol:
        el.append(Paragraph("First Notice of Loss", sec))
        for k, v in fnol.items():
            el.append(Paragraph(f"<b>{k}:</b> {v}", body))

    # conversation transcript
    msgs = state.get("messages") or []
    if msgs:
        el.append(Paragraph("Process transcript", sec))
        for m in msgs:
            who = "Assistant" if m.get("role") == "assistant" else "Customer"
            el.append(Paragraph(f"<b>{who}:</b> {m.get('content','')}", body))
            el.append(Spacer(1, 3))

    # moments
    moments = state.get("moments_of_truth") or []
    if moments:
        el.append(Paragraph("Moments of Truth & Struggle", sec))
        for mo in moments:
            tag = "STRUGGLE" if mo.get("kind") == "struggle" else "MoT"
            el.append(Paragraph(f"<b>[{tag}]</b> {mo.get('label')} ({mo.get('node')})", body))

    doc.build(el)
    return buf.getvalue()


def _money(v):
    if v is None:
        return "—"
    return f"${float(v):,.0f}"


def _yn(v):
    if v is None:
        return "—"
    return "Yes" if v else "No"
