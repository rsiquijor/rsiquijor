"""
Metrics and observability endpoints.
"""
from typing import Optional, List
from datetime import datetime, timedelta
from fastapi import APIRouter, Query
from pydantic import BaseModel
import random

router = APIRouter()


class MetricQuery(BaseModel):
    """Metric query request."""
    metric: str
    service: Optional[str] = None
    labels: Optional[dict] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    step: str = "1m"


class MetricDataPoint(BaseModel):
    """Single metric data point."""
    timestamp: datetime
    value: float


class MetricResult(BaseModel):
    """Metric query result."""
    metric: str
    labels: dict
    values: List[MetricDataPoint]


class LogQuery(BaseModel):
    """Log search query."""
    query: str
    service: Optional[str] = None
    level: Optional[str] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    limit: int = 100


class LogEntry(BaseModel):
    """Log entry."""
    timestamp: datetime
    level: str
    service: str
    message: str
    metadata: Optional[dict] = None


@router.post("/query", response_model=List[MetricResult])
async def query_metrics(query: MetricQuery):
    """
    Query time-series metrics.
    """
    # Generate mock metric data
    end_time = query.end_time or datetime.utcnow()
    start_time = query.start_time or (end_time - timedelta(hours=1))

    # Generate data points
    values = []
    current = start_time
    base_value = random.uniform(50, 100)

    while current <= end_time:
        values.append(MetricDataPoint(
            timestamp=current,
            value=base_value + random.uniform(-10, 10),
        ))
        current += timedelta(minutes=1)

    return [MetricResult(
        metric=query.metric,
        labels=query.labels or {"service": query.service or "unknown"},
        values=values,
    )]


@router.post("/logs/search", response_model=List[LogEntry])
async def search_logs(query: LogQuery):
    """
    Search logs.
    """
    # Generate mock log data
    levels = ["INFO", "WARN", "ERROR", "DEBUG"]
    services = ["checkout-service", "payment-gateway", "user-auth", "inventory-api"]

    logs = []
    for i in range(min(query.limit, 20)):
        level = random.choice(levels)
        if query.level:
            level = query.level

        service = query.service or random.choice(services)

        logs.append(LogEntry(
            timestamp=datetime.utcnow() - timedelta(minutes=i),
            level=level,
            service=service,
            message=f"Sample log message {i} from {service}",
            metadata={"request_id": f"req-{i}", "trace_id": f"trace-{i}"},
        ))

    return logs


@router.get("/services")
async def list_services():
    """
    List monitored services with health status.
    """
    services = [
        {
            "name": "checkout-service",
            "status": "degraded",
            "error_rate": 5.2,
            "latency_p99": 450,
            "requests_per_second": 1234,
        },
        {
            "name": "payment-gateway",
            "status": "healthy",
            "error_rate": 0.1,
            "latency_p99": 120,
            "requests_per_second": 890,
        },
        {
            "name": "user-auth",
            "status": "healthy",
            "error_rate": 0.05,
            "latency_p99": 45,
            "requests_per_second": 2341,
        },
        {
            "name": "inventory-api",
            "status": "healthy",
            "error_rate": 0.2,
            "latency_p99": 89,
            "requests_per_second": 567,
        },
        {
            "name": "cart-service",
            "status": "healthy",
            "error_rate": 0.1,
            "latency_p99": 67,
            "requests_per_second": 1456,
        },
    ]

    return {"services": services}


@router.get("/services/{service_name}")
async def get_service_details(service_name: str):
    """
    Get detailed metrics for a service.
    """
    return {
        "name": service_name,
        "status": "healthy",
        "metrics": {
            "error_rate": 0.5,
            "latency_p50": 45,
            "latency_p95": 120,
            "latency_p99": 250,
            "requests_per_second": 1234,
            "cpu_usage": 45.2,
            "memory_usage": 68.5,
        },
        "slo": {
            "availability": {"target": 99.9, "current": 99.85},
            "latency_p99": {"target": 200, "current": 250},
        },
        "recent_deployments": [
            {"version": "v2.4.1", "deployed_at": datetime.utcnow() - timedelta(hours=2)},
            {"version": "v2.4.0", "deployed_at": datetime.utcnow() - timedelta(days=1)},
        ],
    }


@router.get("/alerts")
async def list_alerts(
    status: Optional[str] = Query(None),
    severity: Optional[str] = Query(None),
):
    """
    List active alerts.
    """
    alerts = [
        {
            "id": "alert-001",
            "name": "High Error Rate",
            "severity": "critical",
            "status": "firing",
            "service": "checkout-service",
            "message": "Error rate > 5% for 5 minutes",
            "started_at": datetime.utcnow() - timedelta(minutes=45),
        },
        {
            "id": "alert-002",
            "name": "High Latency",
            "severity": "warning",
            "status": "firing",
            "service": "checkout-service",
            "message": "P99 latency > 400ms for 10 minutes",
            "started_at": datetime.utcnow() - timedelta(minutes=30),
        },
        {
            "id": "alert-003",
            "name": "Pod Restart",
            "severity": "warning",
            "status": "firing",
            "service": "payment-gateway",
            "message": "Pod restarted 3 times in 10 minutes",
            "started_at": datetime.utcnow() - timedelta(minutes=15),
        },
    ]

    if status:
        alerts = [a for a in alerts if a["status"] == status]
    if severity:
        alerts = [a for a in alerts if a["severity"] == severity]

    return {"alerts": alerts, "total": len(alerts)}


@router.get("/slos")
async def list_slos():
    """
    List SLO status for all services.
    """
    slos = [
        {
            "service": "checkout-service",
            "slo_name": "Availability",
            "target": 99.5,
            "current": 99.2,
            "burn_rate": 1.8,
            "error_budget_remaining": 45,
        },
        {
            "service": "payment-gateway",
            "slo_name": "Availability",
            "target": 99.9,
            "current": 99.95,
            "burn_rate": 0.2,
            "error_budget_remaining": 88,
        },
        {
            "service": "user-auth",
            "slo_name": "Availability",
            "target": 99.9,
            "current": 99.99,
            "burn_rate": 0.1,
            "error_budget_remaining": 92,
        },
        {
            "service": "inventory-api",
            "slo_name": "Availability",
            "target": 99.5,
            "current": 98.5,
            "burn_rate": 3.2,
            "error_budget_remaining": 22,
        },
    ]

    return {"slos": slos}
