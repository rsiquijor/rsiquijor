# AIOpsGPT Runbook Authoring Guide

This guide covers how to create, test, and deploy runbooks in AIOpsGPT.

## Runbook Structure

Runbooks are defined in YAML format with the following structure:

```yaml
name: runbook-name
description: |
  Detailed description of what this runbook does.

category: remediation  # remediation, diagnostic, maintenance
version: 1
requires_approval: true
dry_run_enabled: true
rollback_enabled: true
timeout_seconds: 300

parameters:
  param_name:
    type: string
    required: true
    description: Parameter description
    default: default_value

triggers:
  - type: alert
    condition: "alert.name == 'AlertName'"
  - type: manual

prechecks:
  - name: check_name
    command: kubectl get pods
    expected_exit_code: 0

steps:
  - name: step_name
    description: What this step does
    command: |
      kubectl apply -f config.yaml
    timeout: 60

postchecks:
  - name: verify_success
    command: kubectl get pods
    expected_output: "Running"

rollback:
  - name: undo_changes
    command: kubectl delete -f config.yaml

notifications:
  on_start:
    - channel: slack
      message: "Starting runbook..."
  on_success:
    - channel: slack
      message: "Runbook completed successfully"
  on_failure:
    - channel: pagerduty
      message: "Runbook failed"
```

## Parameters

Parameters support the following types:
- `string`: Text values
- `integer`: Numeric values (can have min/max)
- `boolean`: true/false
- `enum`: List of allowed values

### Parameter Validation

```yaml
parameters:
  replica_count:
    type: integer
    required: true
    min: 1
    max: 10
    description: Number of replicas

  environment:
    type: string
    required: true
    enum: [dev, staging, production]
```

### Using Parameters in Commands

Use Jinja2 templating to reference parameters:

```yaml
steps:
  - name: scale_deployment
    command: |
      kubectl scale deployment/{{ deployment_name }} \
        --replicas={{ replica_count }} \
        -n {{ namespace }}
```

## Triggers

### Alert-Based Triggers

```yaml
triggers:
  - type: alert
    condition: "alert.name == 'HighCPU' && alert.severity >= 'warning'"
```

### Metric-Based Triggers

```yaml
triggers:
  - type: metric
    condition: "metric('cpu_usage', service='api') > 80"
```

### Incident-Based Triggers

```yaml
triggers:
  - type: incident
    condition: "incident.severity == 'critical' && incident.service in ['api', 'web']"
```

### Schedule-Based Triggers

```yaml
triggers:
  - type: schedule
    cron: "0 3 * * *"  # Daily at 3 AM
```

## Steps

### Command Execution

```yaml
steps:
  - name: run_command
    description: Execute a shell command
    command: |
      kubectl get pods -n {{ namespace }}
    timeout: 60
    save_output: pod_list
```

### HTTP Requests

```yaml
steps:
  - name: call_api
    description: Make an API call
    type: http
    method: POST
    url: "https://api.example.com/action"
    headers:
      Authorization: "Bearer {{ api_token }}"
    body:
      key: value
```

### Conditional Steps

```yaml
steps:
  - name: scale_if_needed
    condition: "{{ current_replicas }} < {{ desired_replicas }}"
    command: kubectl scale deployment/api --replicas={{ desired_replicas }}
```

### Parallel Steps

```yaml
steps:
  - name: parallel_operations
    parallel:
      - name: restart_pod_1
        command: kubectl delete pod pod-1
      - name: restart_pod_2
        command: kubectl delete pod pod-2
```

## Pre-checks and Post-checks

Pre-checks run before the main steps and must all pass:

```yaml
prechecks:
  - name: verify_cluster_access
    command: kubectl cluster-info
    expected_exit_code: 0

  - name: check_available_capacity
    command: kubectl top nodes --no-headers | awk '{print $4}'
    save_output: node_memory
```

Post-checks verify the runbook achieved its goal:

```yaml
postchecks:
  - name: verify_pods_running
    command: kubectl get pods -l app=api --no-headers | grep Running | wc -l
    expected_output: "3"
```

## Rollback

Define rollback steps for safe recovery:

```yaml
rollback:
  - name: revert_deployment
    command: kubectl rollout undo deployment/api

  - name: notify_team
    type: notification
    channel: slack
    message: "Rollback executed for {{ runbook_name }}"
```

## Notifications

Configure notifications for different events:

```yaml
notifications:
  on_start:
    - channel: slack
      message: "Starting runbook {{ runbook_name }} in {{ namespace }}"

  on_success:
    - channel: slack
      message: "Runbook completed: {{ runbook_name }}"
    - channel: email
      to: "team@example.com"
      subject: "Runbook Success: {{ runbook_name }}"

  on_failure:
    - channel: pagerduty
      severity: high
      message: "Runbook failed: {{ runbook_name }} - {{ error_message }}"
```

## Best Practices

1. **Always include pre-checks**: Verify the environment before making changes
2. **Use dry-run mode**: Test runbooks before production execution
3. **Define rollback steps**: Every change should be reversible
4. **Set appropriate timeouts**: Prevent runbooks from hanging
5. **Use descriptive names**: Make runbooks self-documenting
6. **Add notifications**: Keep the team informed of execution status
7. **Version your runbooks**: Track changes over time

## Testing Runbooks

### Dry Run

```bash
# Execute in dry-run mode
curl -X POST /api/v1/runbooks/restart-pods/execute \
  -H "Content-Type: application/json" \
  -d '{"parameters": {"namespace": "default"}, "dry_run": true}'
```

### Local Testing

```bash
# Validate YAML syntax
yamllint runbook.yaml

# Test template rendering
python -c "
from jinja2 import Template
import yaml
with open('runbook.yaml') as f:
    rb = yaml.safe_load(f)
for step in rb['steps']:
    t = Template(step['command'])
    print(t.render(namespace='test'))
"
```

## Example Runbooks

See the `/data/seed/runbooks/` directory for production-ready examples:

- `restart-unhealthy-pods.yaml`: Restart pods in error state
- `rollback-deployment.yaml`: Rollback a Kubernetes deployment
- `scale-database-replicas.yaml`: Scale database read replicas
- `clear-redis-cache.yaml`: Clear Redis cache entries
- `quarantine-node.yaml`: Cordon and drain a node
