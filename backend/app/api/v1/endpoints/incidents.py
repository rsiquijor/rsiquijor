"""
Incident management endpoints.
"""
from typing import Optional, List
from datetime import datetime
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
import uuid

router = APIRouter()


class IncidentCreate(BaseModel):
    """Incident creation request."""
    title: str
    description: Optional[str] = None
    severity: str = "medium"
    service: str
    environment: str = "production"
    region: Optional[str] = None


class IncidentUpdate(BaseModel):
    """Incident update request."""
    title: Optional[str] = None
    description: Optional[str] = None
    severity: Optional[str] = None
    status: Optional[str] = None
    root_cause: Optional[str] = None
    resolution: Optional[str] = None


class IncidentResponse(BaseModel):
    """Incident response."""
    id: str
    incident_number: str
    title: str
    description: Optional[str]
    severity: str
    status: str
    service: str
    environment: str
    region: Optional[str]
    root_cause: Optional[str]
    resolution: Optional[str]
    created_at: datetime
    updated_at: datetime
    resolved_at: Optional[datetime]


class IncidentListResponse(BaseModel):
    """Incident list response."""
    incidents: List[IncidentResponse]
    total: int
    page: int
    page_size: int


# Mock incident data
MOCK_INCIDENTS = [
    {
        "id": "11111111-1111-1111-1111-111111111111",
        "incident_number": "INC-4521",
        "title": "High error rate in checkout flow",
        "description": "Checkout service experiencing elevated error rates in us-east-1",
        "severity": "critical",
        "status": "investigating",
        "service": "checkout-service",
        "environment": "production",
        "region": "us-east-1",
        "root_cause": None,
        "resolution": None,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "resolved_at": None,
    },
    {
        "id": "22222222-2222-2222-2222-222222222222",
        "incident_number": "INC-4520",
        "title": "Elevated latency in payment gateway",
        "description": "Payment gateway showing p99 latency above SLO threshold",
        "severity": "high",
        "status": "investigating",
        "service": "payment-gateway",
        "environment": "production",
        "region": "us-east-1",
        "root_cause": None,
        "resolution": None,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "resolved_at": None,
    },
    {
        "id": "33333333-3333-3333-3333-333333333333",
        "incident_number": "INC-4519",
        "title": "Intermittent auth failures",
        "description": "User authentication service showing intermittent failures",
        "severity": "medium",
        "status": "resolved",
        "service": "user-auth",
        "environment": "production",
        "region": "us-west-2",
        "root_cause": "Database connection pool exhaustion",
        "resolution": "Increased connection pool size and added connection timeout",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "resolved_at": datetime.utcnow(),
    },
]


@router.get("", response_model=IncidentListResponse)
async def list_incidents(
    status: Optional[str] = Query(None, description="Filter by status"),
    severity: Optional[str] = Query(None, description="Filter by severity"),
    service: Optional[str] = Query(None, description="Filter by service"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
):
    """
    List incidents with optional filters.
    """
    incidents = MOCK_INCIDENTS.copy()

    # Apply filters
    if status:
        incidents = [i for i in incidents if i["status"] == status]
    if severity:
        incidents = [i for i in incidents if i["severity"] == severity]
    if service:
        incidents = [i for i in incidents if i["service"] == service]

    # Pagination
    total = len(incidents)
    start = (page - 1) * page_size
    end = start + page_size
    incidents = incidents[start:end]

    return IncidentListResponse(
        incidents=[IncidentResponse(**i) for i in incidents],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/{incident_id}", response_model=IncidentResponse)
async def get_incident(incident_id: str):
    """
    Get incident by ID.
    """
    incident = next(
        (i for i in MOCK_INCIDENTS if i["id"] == incident_id or i["incident_number"] == incident_id),
        None
    )

    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    return IncidentResponse(**incident)


@router.post("", response_model=IncidentResponse)
async def create_incident(request: IncidentCreate):
    """
    Create a new incident.
    """
    # Generate incident number
    incident_number = f"INC-{len(MOCK_INCIDENTS) + 4522}"

    incident = {
        "id": str(uuid.uuid4()),
        "incident_number": incident_number,
        "title": request.title,
        "description": request.description,
        "severity": request.severity,
        "status": "open",
        "service": request.service,
        "environment": request.environment,
        "region": request.region,
        "root_cause": None,
        "resolution": None,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "resolved_at": None,
    }

    MOCK_INCIDENTS.append(incident)

    return IncidentResponse(**incident)


@router.patch("/{incident_id}", response_model=IncidentResponse)
async def update_incident(incident_id: str, request: IncidentUpdate):
    """
    Update an incident.
    """
    incident = next(
        (i for i in MOCK_INCIDENTS if i["id"] == incident_id or i["incident_number"] == incident_id),
        None
    )

    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    # Update fields
    for key, value in request.model_dump(exclude_unset=True).items():
        incident[key] = value

    incident["updated_at"] = datetime.utcnow()

    # Set resolved_at if status changed to resolved
    if request.status == "resolved" and not incident.get("resolved_at"):
        incident["resolved_at"] = datetime.utcnow()

    return IncidentResponse(**incident)


@router.post("/{incident_id}/acknowledge")
async def acknowledge_incident(incident_id: str):
    """
    Acknowledge an incident.
    """
    incident = next(
        (i for i in MOCK_INCIDENTS if i["id"] == incident_id or i["incident_number"] == incident_id),
        None
    )

    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    incident["status"] = "acknowledged"
    incident["updated_at"] = datetime.utcnow()

    return {"message": "Incident acknowledged", "incident": IncidentResponse(**incident)}


@router.post("/{incident_id}/resolve")
async def resolve_incident(
    incident_id: str,
    root_cause: Optional[str] = None,
    resolution: Optional[str] = None,
):
    """
    Resolve an incident.
    """
    incident = next(
        (i for i in MOCK_INCIDENTS if i["id"] == incident_id or i["incident_number"] == incident_id),
        None
    )

    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    incident["status"] = "resolved"
    incident["root_cause"] = root_cause
    incident["resolution"] = resolution
    incident["updated_at"] = datetime.utcnow()
    incident["resolved_at"] = datetime.utcnow()

    return {"message": "Incident resolved", "incident": IncidentResponse(**incident)}


@router.get("/{incident_id}/timeline")
async def get_incident_timeline(incident_id: str):
    """
    Get incident timeline/events.
    """
    incident = next(
        (i for i in MOCK_INCIDENTS if i["id"] == incident_id or i["incident_number"] == incident_id),
        None
    )

    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    # Mock timeline
    timeline = [
        {
            "id": str(uuid.uuid4()),
            "event_type": "created",
            "message": "Incident created",
            "created_at": incident["created_at"],
            "source": "system",
        },
        {
            "id": str(uuid.uuid4()),
            "event_type": "alert_correlated",
            "message": "Correlated with alert: High error rate detected",
            "created_at": incident["created_at"],
            "source": "automation",
        },
        {
            "id": str(uuid.uuid4()),
            "event_type": "notification",
            "message": "On-call team notified via PagerDuty",
            "created_at": incident["created_at"],
            "source": "system",
        },
    ]

    return {"timeline": timeline}
