"""GEICO Auto Damage Claim — FastAPI app.

Run:  uvicorn main:app --reload --port 8000
Docs: http://localhost:8000/docs
"""
from __future__ import annotations

import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from routers import claim, export  # noqa: E402

app = FastAPI(
    title="GEICO Auto Damage Claim — AI Process Simulator",
    description="LangGraph-driven claim process API for the CIS 8010 project.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # tighten for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(claim.router)
app.include_router(export.router)


@app.get("/")
def root():
    return {
        "service": "GEICO Auto Damage Claim Simulator",
        "ai": "LangGraph + claude-sonnet-4-6",
        "anthropic_key_loaded": bool(os.getenv("ANTHROPIC_API_KEY")),
        "endpoints": [
            "POST /api/claim/start",
            "POST /api/claim/{id}/message",
            "GET  /api/claim/{id}/state",
            "POST /api/claim/{id}/simulate-supplement",
            "GET  /api/claim/{id}/summary",
            "WS   /api/claim/{id}/ws",
            "POST /api/export/pdf",
        ],
    }


@app.get("/health")
def health():
    return {"status": "ok"}
