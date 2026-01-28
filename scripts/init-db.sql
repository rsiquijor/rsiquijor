-- AIOpsGPT Database Initialization Script
-- PostgreSQL with pgvector extension

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create default tenant
INSERT INTO tenants (id, name, slug, plan, settings)
VALUES (
    '00000000-0000-0000-0000-000000000001',
    'Default Tenant',
    'default',
    'enterprise',
    '{}'::jsonb
) ON CONFLICT (id) DO NOTHING;

-- Create admin user (password: admin123)
INSERT INTO users (id, email, hashed_password, full_name, tenant_id, roles, is_superuser)
VALUES (
    '00000000-0000-0000-0000-000000000001',
    'admin@aiopsgpt.io',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewKyNiGRzqh8kQnG',
    'Admin User',
    '00000000-0000-0000-0000-000000000001',
    '["admin", "operator"]'::jsonb,
    true
) ON CONFLICT (email) DO NOTHING;

-- Create indexes for common queries
CREATE INDEX IF NOT EXISTS idx_incidents_tenant_status ON incidents(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_incidents_service ON incidents(service);
CREATE INDEX IF NOT EXISTS idx_incidents_created_at ON incidents(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_logs_tenant_created ON audit_logs(tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource ON audit_logs(resource_type, resource_id);

CREATE INDEX IF NOT EXISTS idx_runbook_executions_status ON runbook_executions(status);
CREATE INDEX IF NOT EXISTS idx_runbook_executions_created ON runbook_executions(created_at DESC);

-- Create vector index for embeddings (if using pgvector)
-- CREATE INDEX IF NOT EXISTS idx_embeddings_vector ON embeddings USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

COMMENT ON DATABASE aiopsgpt IS 'AIOpsGPT - AI IT Operations Control Center';
