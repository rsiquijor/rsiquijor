"""
Runbook management endpoints.
"""
from typing import Optional, List
from datetime import datetime
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
import uuid

router = APIRouter()


class RunbookCreate(BaseModel):
    """Runbook creation request."""
    name: str
    description: Optional[str] = None
    category: str
    definition: dict
    parameters_schema: Optional[dict] = None
    requires_approval: bool = True


class RunbookResponse(BaseModel):
    """Runbook response."""
    id: str
    name: str
    slug: str
    description: Optional[str]
    category: str
    status: str
    requires_approval: bool
    version: int
    created_at: datetime
    updated_at: datetime


class ExecutionRequest(BaseModel):
    """Runbook execution request."""
    parameters: dict = {}
    dry_run: bool = False


class ExecutionResponse(BaseModel):
    """Runbook execution response."""
    id: str
    runbook_id: str
    status: str
    is_dry_run: bool
    parameters: dict
    created_at: datetime
    started_at: Optional[datetime]
    completed_at: Optional[datetime]


# Mock runbooks
MOCK_RUNBOOKS = [
    {
        "id": "rb-001",
        "name": "Restart Unhealthy Pods",
        "slug": "restart-unhealthy-pods",
        "description": "Restarts pods in unhealthy state in a given namespace",
        "category": "remediation",
        "status": "active",
        "requires_approval": True,
        "version": 1,
        "definition": {
            "steps": [
                {"name": "identify_pods", "action": "kubectl", "command": "get pods --field-selector=status.phase!=Running"},
                {"name": "restart_pods", "action": "kubectl", "command": "delete pod ${pod_name}"},
                {"name": "verify", "action": "kubectl", "command": "get pods"},
            ],
            "rollback": [
                {"name": "scale_up", "action": "kubectl", "command": "scale deployment ${deployment} --replicas=${original_replicas}"},
            ],
        },
        "parameters_schema": {
            "namespace": {"type": "string", "required": True},
            "label_selector": {"type": "string", "required": False},
        },
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
    },
    {
        "id": "rb-002",
        "name": "Scale Database Replicas",
        "slug": "scale-database-replicas",
        "description": "Scales read replicas based on load",
        "category": "remediation",
        "status": "active",
        "requires_approval": True,
        "version": 2,
        "definition": {
            "steps": [
                {"name": "check_current", "action": "aws", "command": "rds describe-db-instances"},
                {"name": "scale_replicas", "action": "aws", "command": "rds modify-db-instance"},
                {"name": "wait", "action": "sleep", "duration": 60},
                {"name": "verify", "action": "aws", "command": "rds describe-db-instances"},
            ],
        },
        "parameters_schema": {
            "instance_id": {"type": "string", "required": True},
            "replica_count": {"type": "integer", "required": True, "min": 1, "max": 5},
        },
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
    },
    {
        "id": "rb-003",
        "name": "Rollback Deployment",
        "slug": "rollback-deployment",
        "description": "Rolls back a Kubernetes deployment to the previous version",
        "category": "remediation",
        "status": "active",
        "requires_approval": True,
        "version": 1,
        "definition": {
            "steps": [
                {"name": "get_history", "action": "kubectl", "command": "rollout history deployment/${deployment}"},
                {"name": "rollback", "action": "kubectl", "command": "rollout undo deployment/${deployment}"},
                {"name": "wait", "action": "kubectl", "command": "rollout status deployment/${deployment}"},
                {"name": "verify", "action": "http", "url": "${health_check_url}"},
            ],
        },
        "parameters_schema": {
            "deployment": {"type": "string", "required": True},
            "namespace": {"type": "string", "required": True, "default": "default"},
            "health_check_url": {"type": "string", "required": False},
        },
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
    },
    {
        "id": "rb-004",
        "name": "Clear Redis Cache",
        "slug": "clear-redis-cache",
        "description": "Clears Redis cache for a specific key pattern",
        "category": "maintenance",
        "status": "active",
        "requires_approval": False,
        "version": 1,
        "definition": {
            "steps": [
                {"name": "scan_keys", "action": "redis", "command": "SCAN 0 MATCH ${pattern}"},
                {"name": "delete_keys", "action": "redis", "command": "DEL ${keys}"},
                {"name": "verify", "action": "redis", "command": "DBSIZE"},
            ],
        },
        "parameters_schema": {
            "pattern": {"type": "string", "required": True, "default": "*"},
            "cluster": {"type": "string", "required": True},
        },
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
    },
    {
        "id": "rb-005",
        "name": "Quarantine Node",
        "slug": "quarantine-node",
        "description": "Cordons and drains a Kubernetes node",
        "category": "remediation",
        "status": "active",
        "requires_approval": True,
        "version": 1,
        "definition": {
            "steps": [
                {"name": "cordon", "action": "kubectl", "command": "cordon ${node}"},
                {"name": "drain", "action": "kubectl", "command": "drain ${node} --ignore-daemonsets --delete-emptydir-data"},
                {"name": "notify", "action": "slack", "message": "Node ${node} has been quarantined"},
            ],
            "rollback": [
                {"name": "uncordon", "action": "kubectl", "command": "uncordon ${node}"},
            ],
        },
        "parameters_schema": {
            "node": {"type": "string", "required": True},
            "reason": {"type": "string", "required": False},
        },
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
    },
]

MOCK_EXECUTIONS = []


@router.get("", response_model=List[RunbookResponse])
async def list_runbooks(
    category: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
):
    """
    List available runbooks.
    """
    runbooks = MOCK_RUNBOOKS.copy()

    if category:
        runbooks = [r for r in runbooks if r["category"] == category]
    if status:
        runbooks = [r for r in runbooks if r["status"] == status]

    return [RunbookResponse(**r) for r in runbooks]


@router.get("/{runbook_id}", response_model=dict)
async def get_runbook(runbook_id: str):
    """
    Get runbook details including full definition.
    """
    runbook = next(
        (r for r in MOCK_RUNBOOKS if r["id"] == runbook_id or r["slug"] == runbook_id),
        None
    )

    if not runbook:
        raise HTTPException(status_code=404, detail="Runbook not found")

    return runbook


@router.post("/{runbook_id}/execute", response_model=ExecutionResponse)
async def execute_runbook(runbook_id: str, request: ExecutionRequest):
    """
    Execute a runbook.

    If the runbook requires approval, the execution will be created in
    'pending_approval' status.
    """
    runbook = next(
        (r for r in MOCK_RUNBOOKS if r["id"] == runbook_id or r["slug"] == runbook_id),
        None
    )

    if not runbook:
        raise HTTPException(status_code=404, detail="Runbook not found")

    execution_id = str(uuid.uuid4())

    # Determine initial status
    if runbook["requires_approval"] and not request.dry_run:
        status = "pending_approval"
    else:
        status = "running" if not request.dry_run else "completed"

    execution = {
        "id": execution_id,
        "runbook_id": runbook["id"],
        "status": status,
        "is_dry_run": request.dry_run,
        "parameters": request.parameters,
        "created_at": datetime.utcnow(),
        "started_at": datetime.utcnow() if status == "running" else None,
        "completed_at": datetime.utcnow() if request.dry_run else None,
    }

    MOCK_EXECUTIONS.append(execution)

    return ExecutionResponse(**execution)


@router.post("/{runbook_id}/executions/{execution_id}/approve")
async def approve_execution(runbook_id: str, execution_id: str):
    """
    Approve a pending runbook execution.
    """
    execution = next(
        (e for e in MOCK_EXECUTIONS if e["id"] == execution_id),
        None
    )

    if not execution:
        raise HTTPException(status_code=404, detail="Execution not found")

    if execution["status"] != "pending_approval":
        raise HTTPException(status_code=400, detail="Execution is not pending approval")

    execution["status"] = "running"
    execution["started_at"] = datetime.utcnow()

    return {"message": "Execution approved", "execution": ExecutionResponse(**execution)}


@router.post("/{runbook_id}/executions/{execution_id}/reject")
async def reject_execution(runbook_id: str, execution_id: str, reason: Optional[str] = None):
    """
    Reject a pending runbook execution.
    """
    execution = next(
        (e for e in MOCK_EXECUTIONS if e["id"] == execution_id),
        None
    )

    if not execution:
        raise HTTPException(status_code=404, detail="Execution not found")

    if execution["status"] != "pending_approval":
        raise HTTPException(status_code=400, detail="Execution is not pending approval")

    execution["status"] = "rejected"
    execution["completed_at"] = datetime.utcnow()

    return {"message": "Execution rejected", "reason": reason}


@router.get("/{runbook_id}/executions")
async def list_executions(
    runbook_id: str,
    status: Optional[str] = Query(None),
):
    """
    List executions for a runbook.
    """
    executions = [e for e in MOCK_EXECUTIONS if e["runbook_id"] == runbook_id]

    if status:
        executions = [e for e in executions if e["status"] == status]

    return {"executions": [ExecutionResponse(**e) for e in executions]}
