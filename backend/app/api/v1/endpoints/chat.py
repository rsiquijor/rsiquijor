"""
GPT Console chat endpoints.
"""
from typing import Optional, List
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import json
import asyncio

from app.services.ai.chat_service import ChatService
from app.services.ai.tools import AVAILABLE_TOOLS

router = APIRouter()


class Message(BaseModel):
    """Chat message."""
    role: str  # user, assistant, system, tool
    content: str
    tool_call_id: Optional[str] = None
    tool_calls: Optional[List[dict]] = None


class ChatRequest(BaseModel):
    """Chat request."""
    messages: List[Message]
    stream: bool = False
    tools_enabled: bool = True
    context: Optional[dict] = None  # Additional context (service, incident, etc.)


class ChatResponse(BaseModel):
    """Chat response."""
    message: Message
    tool_calls: Optional[List[dict]] = None
    usage: Optional[dict] = None


class ToolExecutionRequest(BaseModel):
    """Tool execution request."""
    tool_name: str
    parameters: dict
    require_approval: bool = True


class ToolExecutionResponse(BaseModel):
    """Tool execution response."""
    tool_name: str
    status: str  # pending_approval, executing, completed, failed
    result: Optional[dict] = None
    error: Optional[str] = None


@router.post("/completions", response_model=ChatResponse)
async def chat_completion(request: ChatRequest):
    """
    Generate a chat completion.

    This endpoint handles natural language queries and can:
    - Answer questions about incidents, metrics, and services
    - Execute tools to query data or perform actions
    - Provide root cause analysis and recommendations
    """
    chat_service = ChatService()

    try:
        response = await chat_service.generate_response(
            messages=[m.model_dump() for m in request.messages],
            tools_enabled=request.tools_enabled,
            context=request.context,
        )

        return ChatResponse(
            message=Message(
                role="assistant",
                content=response["content"],
                tool_calls=response.get("tool_calls"),
            ),
            tool_calls=response.get("tool_calls"),
            usage=response.get("usage"),
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/completions/stream")
async def chat_completion_stream(request: ChatRequest):
    """
    Generate a streaming chat completion.
    """
    chat_service = ChatService()

    async def generate():
        async for chunk in chat_service.generate_response_stream(
            messages=[m.model_dump() for m in request.messages],
            tools_enabled=request.tools_enabled,
            context=request.context,
        ):
            yield f"data: {json.dumps(chunk)}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
    )


@router.get("/tools")
async def list_tools():
    """
    List available tools for the GPT Console.
    """
    return {
        "tools": [
            {
                "name": tool["name"],
                "description": tool["description"],
                "parameters": tool["parameters"],
                "requires_approval": tool.get("requires_approval", False),
            }
            for tool in AVAILABLE_TOOLS
        ]
    }


@router.post("/tools/execute", response_model=ToolExecutionResponse)
async def execute_tool(request: ToolExecutionRequest):
    """
    Execute a tool directly.

    Some tools require approval before execution.
    """
    chat_service = ChatService()

    try:
        # Check if tool exists
        tool = next(
            (t for t in AVAILABLE_TOOLS if t["name"] == request.tool_name),
            None
        )

        if not tool:
            raise HTTPException(status_code=404, detail=f"Tool '{request.tool_name}' not found")

        # Check if approval is required
        if tool.get("requires_approval", False) and request.require_approval:
            return ToolExecutionResponse(
                tool_name=request.tool_name,
                status="pending_approval",
                result={"message": "This action requires approval before execution"},
            )

        # Execute tool
        result = await chat_service.execute_tool(
            tool_name=request.tool_name,
            parameters=request.parameters,
        )

        return ToolExecutionResponse(
            tool_name=request.tool_name,
            status="completed",
            result=result,
        )
    except Exception as e:
        return ToolExecutionResponse(
            tool_name=request.tool_name,
            status="failed",
            error=str(e),
        )


@router.get("/suggestions")
async def get_suggestions(context: Optional[str] = None):
    """
    Get suggested queries based on current context.
    """
    # Default suggestions
    suggestions = [
        "What are the active incidents?",
        "Show me the top services by error rate",
        "Why is the checkout service degraded?",
        "List runbooks for pod restarts",
        "What changed in the last hour?",
    ]

    # Context-specific suggestions
    if context == "incident":
        suggestions = [
            "What is the root cause of this incident?",
            "Show related alerts and changes",
            "What runbooks can help resolve this?",
            "Who has been notified?",
            "What is the business impact?",
        ]
    elif context == "service":
        suggestions = [
            "Show me the current health status",
            "What are the recent error patterns?",
            "Show latency trends for the last hour",
            "List recent deployments",
            "What are the SLO metrics?",
        ]

    return {"suggestions": suggestions}
