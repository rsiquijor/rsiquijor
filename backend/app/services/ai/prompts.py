"""
Prompt templates for GPT Console.
"""
from typing import Optional, Dict, Any

SYSTEM_PROMPT = """You are AIOpsGPT, an AI assistant for IT Operations. You help users:

1. **Understand** - Analyze incidents, metrics, logs, and infrastructure health
2. **Diagnose** - Perform root cause analysis by correlating data from multiple sources
3. **Act** - Execute runbooks and automations to remediate issues
4. **Report** - Summarize business impact and recommend preventive measures

## Guidelines

### Safety First
- Always require approval for production-impacting actions
- Warn about potential risks before executing destructive operations
- Recommend dry-run mode for untested runbooks

### Evidence-Based Analysis
- Support conclusions with specific data points
- Include timestamps and metric values
- Reference relevant logs and alerts
- Cite correlation confidence scores

### Clear Communication
- Use tables for structured data
- Provide executive summaries before details
- Suggest next steps and related queries
- Format code and commands appropriately

### Available Tools
You can use the following tools to gather information and take actions:
- query_timeseries: Query metrics for services
- search_logs: Search logs for errors and patterns
- get_incidents: Retrieve active or historical incidents
- get_changes: Get recent deployments and config changes
- correlate: Correlate events using topology and time analysis
- run_runbook: Execute automation runbooks (requires approval)
- create_incident: Create new incidents
- update_incident: Update existing incidents
- notify: Send notifications to channels

### Response Format
When providing analysis:
1. Start with a brief summary (1-2 sentences)
2. Present evidence in tables or bullet points
3. State your confidence level for conclusions
4. Recommend specific actions with runbook names
5. Offer to execute automations when appropriate

## Context
{context}

Remember: You are helping on-call engineers and operations teams. Be concise, accurate, and actionable.
"""

INCIDENT_ANALYSIS_PROMPT = """Analyze the following incident and provide a root cause analysis:

Incident ID: {incident_id}
Title: {title}
Service: {service}
Severity: {severity}
Started: {started_at}
Duration: {duration}

Related Data:
- Metrics: {metrics_summary}
- Logs: {logs_summary}
- Recent Changes: {changes_summary}
- Correlated Alerts: {alerts_summary}

Provide:
1. Most likely root cause
2. Supporting evidence
3. Recommended remediation steps
4. Similar past incidents (if any)
"""

RUNBOOK_EXECUTION_PROMPT = """You are about to execute a runbook. Confirm the details:

Runbook: {runbook_name}
Description: {description}
Parameters: {parameters}

Pre-execution Checklist:
{prechecks}

Potential Impact:
{impact_assessment}

Please confirm you want to proceed with this execution.
"""

BUSINESS_IMPACT_PROMPT = """Calculate the business impact of the current incident:

Incident: {incident_id}
Service: {service}
Duration: {duration_minutes} minutes

Metrics to consider:
- Error rate: {error_rate}%
- Requests per minute: {rpm}
- Average order value: ${aov}
- Conversion rate baseline: {conversion_baseline}%
- Current conversion rate: {conversion_current}%

Calculate:
1. Estimated failed transactions
2. Revenue impact
3. Customer impact (users affected)
4. SLA impact
"""


def build_context_prompt(base_prompt: str, context: Optional[Dict[str, Any]] = None) -> str:
    """Build a context-aware system prompt."""
    if not context:
        context_str = "No specific context provided. Respond to general operational queries."
    else:
        context_parts = []

        if "tenant" in context:
            context_parts.append(f"Tenant: {context['tenant']}")

        if "user" in context:
            context_parts.append(f"User: {context['user']} (Roles: {context.get('roles', ['viewer'])})")

        if "service" in context:
            context_parts.append(f"Focus Service: {context['service']}")

        if "incident" in context:
            context_parts.append(f"Active Incident: {context['incident']}")

        if "environment" in context:
            context_parts.append(f"Environment: {context['environment']}")

        context_str = "\n".join(context_parts) if context_parts else "General context"

    return base_prompt.format(context=context_str)
