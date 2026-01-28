# AIOpsGPT - AI IT Operations Control Center

An intelligent AIOps platform that combines observability, AI-powered analysis, and automated remediation to revolutionize IT operations.

## Overview

AIOpsGPT (also known as ITOpsGPT) is a comprehensive AI-driven IT Operations Control Center that provides:

- **Intelligent Monitoring**: Unified view of metrics, logs, traces, and events across your infrastructure
- **AI-Powered Analysis**: GPT-based natural language interface for querying and analyzing operational data
- **Anomaly Detection**: ML-based detection of issues before they impact users
- **Automated Remediation**: Runbook automation with human-in-the-loop approval workflows
- **Business Impact Mapping**: Connect technical incidents to business KPIs and revenue

## Features

### GPT Console
Natural language interface to:
- Query observability data across all sources
- Perform root cause analysis with evidence
- Execute runbooks with approval gates
- Create and manage incidents/changes
- Get AI-powered recommendations

### Core Modules

| Module | Description |
|--------|-------------|
| **Dashboard** | Cross-domain health, MTTD/MTTR, SLO burn, active incidents |
| **BizOps** | Business KPI mapping, revenue impact analysis |
| **RevOps** | Pipeline health, churn risk from outages |
| **UC Ops** | Voice/collaboration systems (Cisco, Zoom, Teams) |
| **Sys Ops** | Host/VM/container metrics, capacity, patches |
| **Cloud Ops** | AWS/GCP/Azure events, cost anomalies, IAM |
| **Dev Ops** | CI/CD, change correlation, rollbacks |
| **Data Ops** | Pipeline SLAs, data quality, freshness |
| **Sec Ops** | SIEM triage, MITRE mapping, threat intel |

### Integrations

- **Observability**: Prometheus, Datadog, Splunk, New Relic, ELK
- **ITSM**: ServiceNow, Jira Service Management, PagerDuty
- **Cloud**: AWS, GCP, Azure
- **Communication**: Slack, Microsoft Teams, Email
- **Data**: Snowflake, BigQuery, Databricks

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                        │
├─────────────────────────────────────────────────────────────┤
│                   API Gateway (FastAPI)                      │
├─────────────────────────────────────────────────────────────┤
│  Ingest  │  Retrieval  │  Actions  │  Anomaly  │ Correlation │
├─────────────────────────────────────────────────────────────┤
│  PostgreSQL │ ClickHouse │ pgvector │ Redis │ Kafka │ S3    │
└─────────────────────────────────────────────────────────────┘
```

See [Architecture Documentation](./docs/architecture/ARCHITECTURE.md) for detailed diagrams.

## Quick Start

### Prerequisites

- Node.js 20+
- Python 3.11+
- Docker & Docker Compose
- PostgreSQL 15+
- Redis 7+

### Development Setup

```bash
# Clone the repository
git clone https://github.com/your-org/aiopsgpt.git
cd aiopsgpt

# Start infrastructure
docker-compose up -d

# Setup frontend
cd frontend
npm install
npm run dev

# Setup backend (in another terminal)
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Environment Variables

Copy the example environment files:

```bash
cp frontend/.env.example frontend/.env.local
cp backend/.env.example backend/.env
```

## Project Structure

```
aiopsgpt/
├── frontend/                 # Next.js web application
│   ├── src/
│   │   ├── app/             # App router pages
│   │   ├── components/      # React components
│   │   ├── lib/             # Utilities and clients
│   │   └── styles/          # Global styles
│   └── package.json
├── backend/                  # FastAPI services
│   ├── app/
│   │   ├── api/             # API routes
│   │   ├── core/            # Core utilities
│   │   ├── models/          # Database models
│   │   ├── services/        # Business logic
│   │   └── main.py          # Application entry
│   └── requirements.txt
├── infrastructure/           # IaC
│   ├── terraform/           # Cloud infrastructure
│   └── helm/                # Kubernetes charts
├── docs/                    # Documentation
│   ├── architecture/        # Architecture docs
│   ├── api/                 # API documentation
│   └── operations/          # Operational guides
├── scripts/                 # Utility scripts
└── data/                    # Seed data
    └── seed/                # Demo data
```

## API Documentation

Once running, access the API documentation at:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Configuration

### LLM Configuration

AIOpsGPT supports multiple LLM providers:

```yaml
llm:
  provider: openai  # openai, azure, ollama
  model: gpt-4-turbo
  temperature: 0.1
  max_tokens: 4096
```

### Multi-Tenancy

Enable multi-tenant mode:

```yaml
tenancy:
  enabled: true
  isolation: schema  # schema, row
  default_tenant: default
```

## Security

- **Authentication**: SSO via OIDC (Okta, Azure AD, Auth0)
- **Authorization**: Fine-grained RBAC (tenant, domain, service)
- **Data Protection**: TLS everywhere, AES-256 encryption at rest
- **PII Handling**: Automatic redaction in prompts/responses
- **Audit**: Immutable audit log of all actions

## Deployment

### Kubernetes (Recommended)

```bash
# Add Helm repository
helm repo add aiopsgpt https://charts.aiopsgpt.io

# Install
helm install aiopsgpt aiopsgpt/aiopsgpt \
  --namespace aiopsgpt \
  --create-namespace \
  --values values.yaml
```

### Docker Compose (Development)

```bash
docker-compose -f docker-compose.yml up -d
```

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

## License

Copyright 2025. All rights reserved.
