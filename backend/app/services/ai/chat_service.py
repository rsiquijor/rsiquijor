"""
Chat service for GPT Console.
"""
from typing import Optional, List, Dict, Any, AsyncGenerator
import json
from datetime import datetime

from app.core.config import settings
from app.core.logging import get_logger
from app.services.ai.tools import AVAILABLE_TOOLS, execute_tool
from app.services.ai.prompts import SYSTEM_PROMPT, build_context_prompt

logger = get_logger(__name__)


class ChatService:
    """Service for handling GPT Console chat interactions."""

    def __init__(self):
        self.model = settings.OPENAI_MODEL
        self.max_tokens = settings.OPENAI_MAX_TOKENS
        self.temperature = settings.OPENAI_TEMPERATURE

    async def generate_response(
        self,
        messages: List[Dict[str, Any]],
        tools_enabled: bool = True,
        context: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Generate a chat response.

        In production, this would call OpenAI/Azure/local LLM.
        For demo, we return mock responses.
        """
        # Get the last user message
        user_message = next(
            (m["content"] for m in reversed(messages) if m["role"] == "user"),
            ""
        )

        logger.info(f"Processing chat message: {user_message[:100]}...")

        # Build context-aware system prompt
        system_prompt = build_context_prompt(SYSTEM_PROMPT, context)

        # Check if we need to use tools
        tool_calls = []
        if tools_enabled:
            tool_calls = self._identify_tool_calls(user_message)

        # Execute any identified tools
        tool_results = []
        for tool_call in tool_calls:
            try:
                result = await execute_tool(
                    tool_call["name"],
                    tool_call["parameters"],
                )
                tool_results.append({
                    "tool": tool_call["name"],
                    "result": result,
                })
            except Exception as e:
                logger.error(f"Tool execution failed: {e}")
                tool_results.append({
                    "tool": tool_call["name"],
                    "error": str(e),
                })

        # Generate response (mock for demo)
        response_content = self._generate_mock_response(user_message, tool_results)

        return {
            "content": response_content,
            "tool_calls": tool_calls if tool_calls else None,
            "tool_results": tool_results if tool_results else None,
            "usage": {
                "prompt_tokens": len(user_message.split()) * 2,
                "completion_tokens": len(response_content.split()) * 2,
                "total_tokens": (len(user_message.split()) + len(response_content.split())) * 2,
            },
        }

    async def generate_response_stream(
        self,
        messages: List[Dict[str, Any]],
        tools_enabled: bool = True,
        context: Optional[Dict[str, Any]] = None,
    ) -> AsyncGenerator[Dict[str, Any], None]:
        """
        Generate a streaming chat response.
        """
        # For demo, simulate streaming by yielding chunks
        response = await self.generate_response(messages, tools_enabled, context)
        content = response["content"]

        # Yield tool calls first if any
        if response.get("tool_calls"):
            yield {
                "type": "tool_calls",
                "tool_calls": response["tool_calls"],
            }

        # Stream content in chunks
        words = content.split(" ")
        for i, word in enumerate(words):
            yield {
                "type": "content",
                "content": word + (" " if i < len(words) - 1 else ""),
            }

        # Yield completion
        yield {
            "type": "done",
            "usage": response.get("usage"),
        }

    async def execute_tool(
        self,
        tool_name: str,
        parameters: Dict[str, Any],
    ) -> Dict[str, Any]:
        """
        Execute a specific tool.
        """
        return await execute_tool(tool_name, parameters)

    def _identify_tool_calls(self, message: str) -> List[Dict[str, Any]]:
        """
        Identify which tools should be called based on the message.
        """
        message_lower = message.lower()
        tool_calls = []

        # Simple keyword-based tool identification (in production, use LLM)
        if any(word in message_lower for word in ["metrics", "latency", "error rate", "p99", "cpu", "memory"]):
            tool_calls.append({
                "name": "query_timeseries",
                "parameters": {
                    "metric": "error_rate",
                    "service": self._extract_service(message),
                    "window": "1h",
                },
            })

        if any(word in message_lower for word in ["logs", "errors", "exceptions", "stack trace"]):
            tool_calls.append({
                "name": "search_logs",
                "parameters": {
                    "service": self._extract_service(message),
                    "query": "error",
                    "window": "1h",
                },
            })

        if any(word in message_lower for word in ["incident", "outage", "issue", "problem"]):
            tool_calls.append({
                "name": "get_incidents",
                "parameters": {
                    "status": "active",
                    "window": "24h",
                },
            })

        if any(word in message_lower for word in ["change", "deployment", "release", "deploy"]):
            tool_calls.append({
                "name": "get_changes",
                "parameters": {
                    "window": "24h",
                },
            })

        return tool_calls

    def _extract_service(self, message: str) -> str:
        """
        Extract service name from message.
        """
        services = ["checkout", "payment", "user", "auth", "inventory", "cart", "search"]

        for service in services:
            if service in message.lower():
                return f"{service}-service"

        return "unknown-service"

    def _generate_mock_response(
        self,
        message: str,
        tool_results: List[Dict[str, Any]],
    ) -> str:
        """
        Generate a mock response for demo purposes.
        """
        message_lower = message.lower()

        # Check for specific query types
        if "checkout" in message_lower and ("fail" in message_lower or "error" in message_lower):
            return self._get_checkout_rca_response()

        if "incident" in message_lower:
            return self._get_incidents_response()

        if "slo" in message_lower or "error budget" in message_lower:
            return self._get_slo_response()

        if "runbook" in message_lower or "playbook" in message_lower:
            return self._get_runbook_response()

        if "change" in message_lower or "deploy" in message_lower:
            return self._get_changes_response()

        # Default response
        return self._get_default_response(message)

    def _get_checkout_rca_response(self) -> str:
        return """## Root Cause Analysis: Checkout Service Degradation

Based on my analysis of metrics, logs, and recent changes:

### Summary
The checkout service in us-east-1 is experiencing elevated error rates (5.2%) due to a code change deployed 45 minutes ago.

### Evidence
1. **Metrics**: Error rate increased from 0.1% to 5.2% at 14:32 UTC
2. **Logs**: `NullPointerException` in `PaymentProcessor.validateCard()` - 2,340 occurrences
3. **Change Correlation**: Deployment `deploy-4521` to checkout-service at 14:20 UTC modified `PaymentProcessor.java`
4. **Impact**: ~2,400 failed checkout attempts, estimated revenue impact: $108,000

### Timeline
- 14:20 UTC - Deployment deploy-4521 completed
- 14:32 UTC - Error rate began increasing
- 14:45 UTC - Alert triggered, on-call notified
- 15:05 UTC - Current time, investigating

### Recommended Actions
1. **Immediate**: Rollback deployment `deploy-4521`
2. **Short-term**: Review code changes in `PaymentProcessor.validateCard()`
3. **Follow-up**: Add validation tests before deployment

Would you like me to execute the rollback runbook? This requires approval."""

    def _get_incidents_response(self) -> str:
        return """## Active Incidents

| ID | Service | Severity | Status | Duration | Impact |
|-----|---------|----------|--------|----------|--------|
| INC-4521 | checkout-service | Critical | Investigating | 45m | $108K revenue |
| INC-4520 | payment-gateway | High | Investigating | 1h 23m | $23K revenue |
| INC-4519 | user-auth | Medium | Monitoring | 2h 15m | 500 users |

### Summary
- **Active**: 3 incidents (1 critical, 1 high, 1 medium)
- **MTTR (24h)**: 52 minutes
- **Total Revenue Impact**: $131,400

### Recommendations
1. Focus on INC-4521 (checkout-service) - highest business impact
2. INC-4520 may be related to INC-4521 (same region)
3. Consider rolling back recent changes

Would you like details on any specific incident?"""

    def _get_slo_response(self) -> str:
        return """## SLO Status Overview

| Service | SLO | Target | Current | Error Budget |
|---------|-----|--------|---------|--------------|
| Checkout API | Availability | 99.5% | 99.2% | 45% remaining |
| Payment Service | Availability | 99.9% | 99.95% | 88% remaining |
| User Auth | Availability | 99.9% | 99.99% | 92% remaining |
| Inventory API | Availability | 99.5% | 98.5% | 22% remaining |

### Alerts
- **Checkout API**: Error budget burn rate 1.8x - will exhaust in 3 days at current rate
- **Inventory API**: Error budget critically low - recommend investigation

### Recommendations
1. Prioritize checkout-service incident to preserve error budget
2. Review inventory-api for recurring issues
3. Consider tightening SLOs for user-auth (exceeding targets consistently)"""

    def _get_runbook_response(self) -> str:
        return """## Available Runbooks

| Runbook | Category | Approval | Description |
|---------|----------|----------|-------------|
| Restart Unhealthy Pods | Remediation | Required | Restarts pods in unhealthy state |
| Scale Database Replicas | Remediation | Required | Scales read replicas based on load |
| Rollback Deployment | Remediation | Required | Rolls back to previous version |
| Clear Redis Cache | Maintenance | Not Required | Clears cache for key pattern |
| Quarantine Node | Remediation | Required | Cordons and drains a K8s node |

### Suggested for Current Incident (INC-4521)
1. **Rollback Deployment** - Recommended for checkout-service
   - Parameters: deployment=checkout-service, namespace=production
   - Estimated time: 3-5 minutes

Would you like to execute any of these runbooks?"""

    def _get_changes_response(self) -> str:
        return """## Recent Changes (Last 24 Hours)

| ID | Service | Type | Status | Time | Author |
|----|---------|------|--------|------|--------|
| deploy-4521 | checkout-service | Deployment | Failed | 45m ago | john.doe |
| deploy-4520 | payment-gateway | Deployment | Success | 2h ago | jane.smith |
| deploy-4519 | user-auth | Deployment | Success | 4h ago | bob.wilson |
| cfg-1234 | inventory-api | Config | Success | 6h ago | alice.jones |

### Change-Incident Correlation
**High Confidence (92%)**: deploy-4521 correlated with INC-4521
- Deployment completed at 14:20 UTC
- Incident started at 14:32 UTC (12 minutes later)
- Changed files: `PaymentProcessor.java`, `CheckoutController.java`

### Recommendation
Consider rolling back deploy-4521 to mitigate INC-4521."""

    def _get_default_response(self, message: str) -> str:
        return f"""I understand you're asking about: "{message}"

Based on the current system state:
- All critical services are operational
- 3 active incidents being investigated
- No major anomalies detected in the last hour

What specific information would you like me to investigate?

**Suggested queries:**
- "What's causing the checkout errors?"
- "Show me the top incidents"
- "What changed in the last hour?"
- "List available runbooks for pod restarts" """
