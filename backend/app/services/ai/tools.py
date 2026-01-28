"""
Tool definitions and execution for GPT Console.
"""
from typing import Dict, Any, List
from datetime import datetime, timedelta
import random

from app.core.logging import get_logger

logger = get_logger(__name__)


# Tool definitions following OpenAI function calling schema
AVAILABLE_TOOLS = [
    {
        "name": "query_timeseries",
        "description": "Query time-series metrics for a service",
        "parameters": {
            "type": "object",
            "properties": {
                "metric": {
                    "type": "string",
                    "description": "The metric to query (e.g., error_rate, latency_p99, cpu_usage)",
                },
                "service": {
                    "type": "string",
                    "description": "The service name",
                },
                "window": {
                    "type": "string",
                    "description": "Time window (e.g., 1h, 24h, 7d)",
                    "default": "1h",
                },
            },
            "required": ["metric", "service"],
        },
        "requires_approval": False,
    },
    {
        "name": "search_logs",
        "description": "Search logs for a service",
        "parameters": {
            "type": "object",
            "properties": {
                "service": {
                    "type": "string",
                    "description": "The service name",
                },
                "query": {
                    "type": "string",
                    "description": "Search query",
                },
                "window": {
                    "type": "string",
                    "description": "Time window",
                    "default": "1h",
                },
                "level": {
                    "type": "string",
                    "description": "Log level filter (ERROR, WARN, INFO)",
                },
            },
            "required": ["service", "query"],
        },
        "requires_approval": False,
    },
    {
        "name": "get_incidents",
        "description": "Get incidents with optional filters",
        "parameters": {
            "type": "object",
            "properties": {
                "status": {
                    "type": "string",
                    "description": "Filter by status (active, resolved, all)",
                    "default": "active",
                },
                "severity": {
                    "type": "string",
                    "description": "Filter by severity (critical, high, medium, low)",
                },
                "window": {
                    "type": "string",
                    "description": "Time window",
                    "default": "24h",
                },
            },
        },
        "requires_approval": False,
    },
    {
        "name": "get_changes",
        "description": "Get recent changes (deployments, config changes)",
        "parameters": {
            "type": "object",
            "properties": {
                "service": {
                    "type": "string",
                    "description": "Filter by service",
                },
                "type": {
                    "type": "string",
                    "description": "Change type (deployment, config, all)",
                },
                "window": {
                    "type": "string",
                    "description": "Time window",
                    "default": "24h",
                },
            },
        },
        "requires_approval": False,
    },
    {
        "name": "correlate",
        "description": "Correlate events using topology and time-based analysis",
        "parameters": {
            "type": "object",
            "properties": {
                "incident_id": {
                    "type": "string",
                    "description": "Incident ID to correlate",
                },
                "include_changes": {
                    "type": "boolean",
                    "description": "Include recent changes in correlation",
                    "default": True,
                },
                "include_alerts": {
                    "type": "boolean",
                    "description": "Include related alerts",
                    "default": True,
                },
            },
            "required": ["incident_id"],
        },
        "requires_approval": False,
    },
    {
        "name": "run_runbook",
        "description": "Execute a runbook with specified parameters",
        "parameters": {
            "type": "object",
            "properties": {
                "runbook_id": {
                    "type": "string",
                    "description": "Runbook ID or slug",
                },
                "parameters": {
                    "type": "object",
                    "description": "Runbook parameters",
                },
                "dry_run": {
                    "type": "boolean",
                    "description": "Execute as dry run",
                    "default": False,
                },
            },
            "required": ["runbook_id"],
        },
        "requires_approval": True,
    },
    {
        "name": "create_incident",
        "description": "Create a new incident",
        "parameters": {
            "type": "object",
            "properties": {
                "title": {
                    "type": "string",
                    "description": "Incident title",
                },
                "severity": {
                    "type": "string",
                    "description": "Severity (critical, high, medium, low)",
                },
                "service": {
                    "type": "string",
                    "description": "Affected service",
                },
                "description": {
                    "type": "string",
                    "description": "Incident description",
                },
            },
            "required": ["title", "severity", "service"],
        },
        "requires_approval": True,
    },
    {
        "name": "update_incident",
        "description": "Update an existing incident",
        "parameters": {
            "type": "object",
            "properties": {
                "incident_id": {
                    "type": "string",
                    "description": "Incident ID",
                },
                "status": {
                    "type": "string",
                    "description": "New status",
                },
                "root_cause": {
                    "type": "string",
                    "description": "Root cause analysis",
                },
                "resolution": {
                    "type": "string",
                    "description": "Resolution notes",
                },
            },
            "required": ["incident_id"],
        },
        "requires_approval": True,
    },
    {
        "name": "notify",
        "description": "Send notification to a channel",
        "parameters": {
            "type": "object",
            "properties": {
                "channel": {
                    "type": "string",
                    "description": "Notification channel (slack, teams, pagerduty, email)",
                },
                "message": {
                    "type": "string",
                    "description": "Message content",
                },
                "target": {
                    "type": "string",
                    "description": "Target (channel name, email, etc.)",
                },
            },
            "required": ["channel", "message"],
        },
        "requires_approval": True,
    },
]


async def execute_tool(tool_name: str, parameters: Dict[str, Any]) -> Dict[str, Any]:
    """
    Execute a tool and return results.
    """
    logger.info(f"Executing tool: {tool_name} with params: {parameters}")

    tool_handlers = {
        "query_timeseries": _query_timeseries,
        "search_logs": _search_logs,
        "get_incidents": _get_incidents,
        "get_changes": _get_changes,
        "correlate": _correlate,
        "run_runbook": _run_runbook,
        "create_incident": _create_incident,
        "update_incident": _update_incident,
        "notify": _notify,
    }

    handler = tool_handlers.get(tool_name)
    if not handler:
        raise ValueError(f"Unknown tool: {tool_name}")

    return await handler(parameters)


async def _query_timeseries(params: Dict[str, Any]) -> Dict[str, Any]:
    """Query time-series metrics."""
    metric = params.get("metric", "error_rate")
    service = params.get("service", "unknown")

    # Generate mock data
    now = datetime.utcnow()
    data_points = []
    base_value = 0.1 if metric == "error_rate" else 50.0

    for i in range(60):
        timestamp = now - timedelta(minutes=59 - i)
        value = base_value + random.uniform(-0.5, 0.5)
        if "checkout" in service.lower() and i > 45:
            value = base_value + random.uniform(3, 7)  # Simulate spike
        data_points.append({"timestamp": timestamp.isoformat(), "value": round(value, 2)})

    return {
        "metric": metric,
        "service": service,
        "data": data_points,
        "summary": {
            "current": data_points[-1]["value"],
            "average": round(sum(d["value"] for d in data_points) / len(data_points), 2),
            "max": round(max(d["value"] for d in data_points), 2),
            "min": round(min(d["value"] for d in data_points), 2),
        },
    }


async def _search_logs(params: Dict[str, Any]) -> Dict[str, Any]:
    """Search logs."""
    service = params.get("service", "unknown")
    query = params.get("query", "")

    # Generate mock logs
    logs = []
    for i in range(10):
        logs.append({
            "timestamp": (datetime.utcnow() - timedelta(minutes=i)).isoformat(),
            "level": random.choice(["ERROR", "WARN", "INFO"]),
            "message": f"Sample log message matching '{query}' from {service}",
            "trace_id": f"trace-{i:04d}",
        })

    return {
        "service": service,
        "query": query,
        "total_matches": 2340,
        "logs": logs,
    }


async def _get_incidents(params: Dict[str, Any]) -> Dict[str, Any]:
    """Get incidents."""
    return {
        "incidents": [
            {
                "id": "INC-4521",
                "title": "High error rate in checkout flow",
                "severity": "critical",
                "status": "investigating",
                "service": "checkout-service",
                "duration_minutes": 45,
            },
            {
                "id": "INC-4520",
                "title": "Elevated latency in payment gateway",
                "severity": "high",
                "status": "investigating",
                "service": "payment-gateway",
                "duration_minutes": 83,
            },
        ],
        "total": 2,
    }


async def _get_changes(params: Dict[str, Any]) -> Dict[str, Any]:
    """Get recent changes."""
    return {
        "changes": [
            {
                "id": "deploy-4521",
                "type": "deployment",
                "service": "checkout-service",
                "version": "v2.4.1",
                "status": "completed",
                "time": (datetime.utcnow() - timedelta(minutes=45)).isoformat(),
                "author": "john.doe",
            },
            {
                "id": "deploy-4520",
                "type": "deployment",
                "service": "payment-gateway",
                "version": "v3.1.0",
                "status": "completed",
                "time": (datetime.utcnow() - timedelta(hours=2)).isoformat(),
                "author": "jane.smith",
            },
        ],
        "total": 2,
    }


async def _correlate(params: Dict[str, Any]) -> Dict[str, Any]:
    """Correlate events."""
    return {
        "incident_id": params.get("incident_id"),
        "correlations": {
            "changes": [
                {
                    "id": "deploy-4521",
                    "confidence": 0.92,
                    "reason": "Deployed 12 minutes before incident start",
                }
            ],
            "alerts": [
                {
                    "id": "alert-001",
                    "confidence": 0.88,
                    "reason": "Same service and time window",
                }
            ],
            "topology": [
                {
                    "service": "payment-gateway",
                    "relationship": "downstream",
                    "impact": "degraded",
                }
            ],
        },
    }


async def _run_runbook(params: Dict[str, Any]) -> Dict[str, Any]:
    """Execute a runbook."""
    return {
        "status": "pending_approval",
        "runbook_id": params.get("runbook_id"),
        "execution_id": "exec-12345",
        "message": "Runbook execution requires approval. Notification sent to approvers.",
    }


async def _create_incident(params: Dict[str, Any]) -> Dict[str, Any]:
    """Create an incident."""
    return {
        "status": "created",
        "incident_id": "INC-4522",
        "title": params.get("title"),
        "message": "Incident created successfully",
    }


async def _update_incident(params: Dict[str, Any]) -> Dict[str, Any]:
    """Update an incident."""
    return {
        "status": "updated",
        "incident_id": params.get("incident_id"),
        "message": "Incident updated successfully",
    }


async def _notify(params: Dict[str, Any]) -> Dict[str, Any]:
    """Send notification."""
    return {
        "status": "sent",
        "channel": params.get("channel"),
        "message": "Notification sent successfully",
    }
