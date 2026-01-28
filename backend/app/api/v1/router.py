"""
API v1 router.
"""
from fastapi import APIRouter

from app.api.v1.endpoints import (
    auth,
    chat,
    incidents,
    runbooks,
    metrics,
    dashboard,
    integrations,
)

api_router = APIRouter()

# Auth endpoints
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])

# GPT Console / Chat endpoints
api_router.include_router(chat.router, prefix="/chat", tags=["GPT Console"])

# Incident management
api_router.include_router(incidents.router, prefix="/incidents", tags=["Incidents"])

# Runbook management
api_router.include_router(runbooks.router, prefix="/runbooks", tags=["Runbooks"])

# Metrics and observability
api_router.include_router(metrics.router, prefix="/metrics", tags=["Metrics"])

# Dashboard data
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["Dashboard"])

# Integrations
api_router.include_router(integrations.router, prefix="/integrations", tags=["Integrations"])
