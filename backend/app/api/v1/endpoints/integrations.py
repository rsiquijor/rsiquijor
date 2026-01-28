"""
Integration management endpoints.
"""
from typing import Optional, List
from datetime import datetime
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()


class IntegrationConfig(BaseModel):
    """Integration configuration."""
    name: str
    type: str
    config: dict
    enabled: bool = True


class IntegrationResponse(BaseModel):
    """Integration response."""
    id: str
    name: str
    type: str
    status: str
    last_sync: Optional[datetime]
    metrics: Optional[dict]


# Mock integrations
MOCK_INTEGRATIONS = [
    {
        "id": "int-prometheus",
        "name": "Prometheus",
        "type": "observability",
        "status": "connected",
        "last_sync": datetime.utcnow(),
        "metrics": {"data_points_per_day": 1200000},
    },
    {
        "id": "int-datadog",
        "name": "Datadog",
        "type": "observability",
        "status": "connected",
        "last_sync": datetime.utcnow(),
        "metrics": {"data_points_per_day": 890000},
    },
    {
        "id": "int-pagerduty",
        "name": "PagerDuty",
        "type": "alerting",
        "status": "connected",
        "last_sync": datetime.utcnow(),
        "metrics": {"alerts_per_day": 45},
    },
    {
        "id": "int-slack",
        "name": "Slack",
        "type": "communication",
        "status": "connected",
        "last_sync": datetime.utcnow(),
        "metrics": {"channels": 12, "messages_per_day": 234},
    },
    {
        "id": "int-servicenow",
        "name": "ServiceNow",
        "type": "itsm",
        "status": "connected",
        "last_sync": datetime.utcnow(),
        "metrics": {"tickets_per_day": 156},
    },
    {
        "id": "int-aws",
        "name": "AWS",
        "type": "cloud",
        "status": "connected",
        "last_sync": datetime.utcnow(),
        "metrics": {"resources": 847},
    },
    {
        "id": "int-github",
        "name": "GitHub",
        "type": "vcs",
        "status": "connected",
        "last_sync": datetime.utcnow(),
        "metrics": {"repos": 24, "deployments_per_day": 12},
    },
]


@router.get("", response_model=List[IntegrationResponse])
async def list_integrations(type: Optional[str] = None):
    """
    List all configured integrations.
    """
    integrations = MOCK_INTEGRATIONS.copy()

    if type:
        integrations = [i for i in integrations if i["type"] == type]

    return [IntegrationResponse(**i) for i in integrations]


@router.get("/{integration_id}", response_model=IntegrationResponse)
async def get_integration(integration_id: str):
    """
    Get integration details.
    """
    integration = next(
        (i for i in MOCK_INTEGRATIONS if i["id"] == integration_id),
        None
    )

    if not integration:
        raise HTTPException(status_code=404, detail="Integration not found")

    return IntegrationResponse(**integration)


@router.post("", response_model=IntegrationResponse)
async def create_integration(config: IntegrationConfig):
    """
    Create a new integration.
    """
    integration = {
        "id": f"int-{config.name.lower().replace(' ', '-')}",
        "name": config.name,
        "type": config.type,
        "status": "pending",
        "last_sync": None,
        "metrics": None,
    }

    MOCK_INTEGRATIONS.append(integration)

    return IntegrationResponse(**integration)


@router.post("/{integration_id}/test")
async def test_integration(integration_id: str):
    """
    Test integration connectivity.
    """
    integration = next(
        (i for i in MOCK_INTEGRATIONS if i["id"] == integration_id),
        None
    )

    if not integration:
        raise HTTPException(status_code=404, detail="Integration not found")

    return {
        "status": "success",
        "message": f"Successfully connected to {integration['name']}",
        "latency_ms": 45,
    }


@router.post("/{integration_id}/sync")
async def sync_integration(integration_id: str):
    """
    Trigger a manual sync for an integration.
    """
    integration = next(
        (i for i in MOCK_INTEGRATIONS if i["id"] == integration_id),
        None
    )

    if not integration:
        raise HTTPException(status_code=404, detail="Integration not found")

    integration["last_sync"] = datetime.utcnow()

    return {
        "status": "success",
        "message": f"Sync triggered for {integration['name']}",
        "last_sync": integration["last_sync"],
    }


@router.delete("/{integration_id}")
async def delete_integration(integration_id: str):
    """
    Delete an integration.
    """
    global MOCK_INTEGRATIONS

    integration = next(
        (i for i in MOCK_INTEGRATIONS if i["id"] == integration_id),
        None
    )

    if not integration:
        raise HTTPException(status_code=404, detail="Integration not found")

    MOCK_INTEGRATIONS = [i for i in MOCK_INTEGRATIONS if i["id"] != integration_id]

    return {"message": f"Integration {integration['name']} deleted"}


@router.get("/types/available")
async def list_available_integrations():
    """
    List available integration types.
    """
    return {
        "integrations": [
            {
                "type": "observability",
                "providers": ["Prometheus", "Datadog", "New Relic", "Splunk", "Elastic"],
            },
            {
                "type": "alerting",
                "providers": ["PagerDuty", "Opsgenie", "VictorOps"],
            },
            {
                "type": "itsm",
                "providers": ["ServiceNow", "Jira Service Management", "Zendesk"],
            },
            {
                "type": "communication",
                "providers": ["Slack", "Microsoft Teams", "Email"],
            },
            {
                "type": "cloud",
                "providers": ["AWS", "Google Cloud", "Microsoft Azure"],
            },
            {
                "type": "vcs",
                "providers": ["GitHub", "GitLab", "Bitbucket"],
            },
            {
                "type": "data",
                "providers": ["Snowflake", "BigQuery", "Databricks", "Redshift"],
            },
        ]
    }
