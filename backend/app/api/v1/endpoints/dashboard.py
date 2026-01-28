"""
Dashboard data endpoints.
"""
from datetime import datetime, timedelta
from fastapi import APIRouter
import random

router = APIRouter()


@router.get("/summary")
async def get_dashboard_summary():
    """
    Get dashboard summary data.
    """
    return {
        "incidents": {
            "active": 3,
            "critical": 1,
            "high": 1,
            "medium": 1,
            "resolved_today": 5,
        },
        "metrics": {
            "mttd_minutes": 2.3,
            "mttr_minutes": 18,
            "automation_rate": 67,
            "noise_reduction": 62,
        },
        "slo_status": {
            "healthy": 8,
            "warning": 3,
            "critical": 1,
        },
        "automations": {
            "executed_today": 24,
            "successful": 22,
            "failed": 2,
            "pending_approval": 3,
        },
    }


@router.get("/module-health")
async def get_module_health():
    """
    Get health status for all modules.
    """
    return {
        "modules": [
            {
                "id": "ucops",
                "name": "UC Ops",
                "status": "healthy",
                "metrics": {"mean_mos": 4.2, "call_drop_rate": 0.3},
            },
            {
                "id": "sysops",
                "name": "Sys Ops",
                "status": "critical",
                "metrics": {"hosts_healthy": 247, "hosts_total": 250, "cpu_alerts": 3},
            },
            {
                "id": "cloudops",
                "name": "Cloud Ops",
                "status": "healthy",
                "metrics": {"regions_healthy": 4, "regions_total": 4, "daily_cost": 12400},
            },
            {
                "id": "devops",
                "name": "Dev Ops",
                "status": "warning",
                "metrics": {"deploy_rate": 12, "failed_builds": 2},
            },
            {
                "id": "dataops",
                "name": "Data Ops",
                "status": "healthy",
                "metrics": {"pipelines_healthy": 45, "pipelines_total": 45, "freshness": 98},
            },
            {
                "id": "secops",
                "name": "Sec Ops",
                "status": "healthy",
                "metrics": {"open_alerts": 7, "critical_alerts": 0},
            },
        ]
    }


@router.get("/business-impact")
async def get_business_impact():
    """
    Get business impact metrics.
    """
    return {
        "revenue_at_risk": 108000,
        "affected_orders_per_minute": 171,
        "checkout_conversion": {
            "current": 76.3,
            "baseline": 83.1,
            "change": -6.8,
        },
        "active_users": 34200,
        "incident_impacts": [
            {
                "incident_id": "INC-4521",
                "service": "checkout-service",
                "revenue_impact": 108000,
                "duration_minutes": 45,
            },
            {
                "incident_id": "INC-4520",
                "service": "payment-gateway",
                "revenue_impact": 23400,
                "duration_minutes": 83,
            },
        ],
    }


@router.get("/recent-automations")
async def get_recent_automations():
    """
    Get recent automation executions.
    """
    return {
        "automations": [
            {
                "id": "exec-001",
                "runbook": "Scale read replicas",
                "service": "postgres-cluster",
                "status": "completed",
                "executed_at": datetime.utcnow() - timedelta(minutes=5),
            },
            {
                "id": "exec-002",
                "runbook": "Restart unhealthy pods",
                "service": "checkout-service",
                "status": "completed",
                "executed_at": datetime.utcnow() - timedelta(minutes=12),
            },
            {
                "id": "exec-003",
                "runbook": "Clear cache",
                "service": "redis-cluster",
                "status": "running",
                "executed_at": datetime.utcnow() - timedelta(minutes=2),
            },
            {
                "id": "exec-004",
                "runbook": "Rollback deployment",
                "service": "payment-gateway",
                "status": "pending_approval",
                "executed_at": datetime.utcnow() - timedelta(minutes=1),
            },
        ]
    }


@router.get("/error-budget")
async def get_error_budget():
    """
    Get error budget burn data.
    """
    services = [
        {"name": "Checkout API", "consumed": 45, "remaining": 55, "burn_rate": 1.8},
        {"name": "Payment Service", "consumed": 12, "remaining": 88, "burn_rate": 0.4},
        {"name": "User Auth", "consumed": 8, "remaining": 92, "burn_rate": 0.2},
        {"name": "Inventory API", "consumed": 78, "remaining": 22, "burn_rate": 3.2},
        {"name": "Cart Service", "consumed": 23, "remaining": 77, "burn_rate": 0.6},
        {"name": "Search API", "consumed": 15, "remaining": 85, "burn_rate": 0.3},
    ]

    return {"error_budgets": services}


@router.get("/trends")
async def get_trends():
    """
    Get trend data for key metrics.
    """
    # Generate mock trend data
    now = datetime.utcnow()
    points = []

    for i in range(24):
        points.append({
            "timestamp": (now - timedelta(hours=23-i)).isoformat(),
            "incidents": random.randint(0, 5),
            "alerts": random.randint(10, 50),
            "automations": random.randint(5, 20),
            "error_rate": random.uniform(0.1, 2.0),
        })

    return {"trends": points}
