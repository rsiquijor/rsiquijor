-- AIOpsGPT ClickHouse Initialization Script
-- Time-series data storage for metrics, logs, and traces

-- Create database
CREATE DATABASE IF NOT EXISTS aiopsgpt;

-- Metrics table (high-cardinality time-series data)
CREATE TABLE IF NOT EXISTS aiopsgpt.metrics (
    tenant_id UUID,
    timestamp DateTime64(3),
    metric_name LowCardinality(String),
    service LowCardinality(String),
    environment LowCardinality(String),
    region LowCardinality(String),
    labels Map(String, String),
    value Float64,

    INDEX idx_metric_name metric_name TYPE bloom_filter GRANULARITY 4,
    INDEX idx_service service TYPE bloom_filter GRANULARITY 4
)
ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (tenant_id, metric_name, service, timestamp)
TTL timestamp + INTERVAL 30 DAY
SETTINGS index_granularity = 8192;

-- Logs table
CREATE TABLE IF NOT EXISTS aiopsgpt.logs (
    tenant_id UUID,
    timestamp DateTime64(3),
    level LowCardinality(String),
    service LowCardinality(String),
    environment LowCardinality(String),
    message String,
    trace_id String,
    span_id String,
    attributes Map(String, String),

    INDEX idx_level level TYPE set(0) GRANULARITY 4,
    INDEX idx_service service TYPE bloom_filter GRANULARITY 4,
    INDEX idx_trace_id trace_id TYPE bloom_filter GRANULARITY 4,
    INDEX idx_message message TYPE tokenbf_v1(10240, 3, 0) GRANULARITY 4
)
ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (tenant_id, service, timestamp)
TTL timestamp + INTERVAL 7 DAY
SETTINGS index_granularity = 8192;

-- Traces table (OpenTelemetry spans)
CREATE TABLE IF NOT EXISTS aiopsgpt.traces (
    tenant_id UUID,
    timestamp DateTime64(3),
    trace_id String,
    span_id String,
    parent_span_id String,
    service LowCardinality(String),
    operation_name String,
    duration_ms Float64,
    status_code LowCardinality(String),
    attributes Map(String, String),
    events Array(Tuple(
        timestamp DateTime64(3),
        name String,
        attributes Map(String, String)
    )),

    INDEX idx_trace_id trace_id TYPE bloom_filter GRANULARITY 4,
    INDEX idx_service service TYPE bloom_filter GRANULARITY 4
)
ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (tenant_id, service, trace_id, timestamp)
TTL timestamp + INTERVAL 7 DAY
SETTINGS index_granularity = 8192;

-- Events table (generic events from various sources)
CREATE TABLE IF NOT EXISTS aiopsgpt.events (
    tenant_id UUID,
    timestamp DateTime64(3),
    event_type LowCardinality(String),
    source LowCardinality(String),
    service LowCardinality(String),
    severity LowCardinality(String),
    title String,
    description String,
    metadata Map(String, String),

    INDEX idx_event_type event_type TYPE set(0) GRANULARITY 4,
    INDEX idx_source source TYPE bloom_filter GRANULARITY 4,
    INDEX idx_severity severity TYPE set(0) GRANULARITY 4
)
ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (tenant_id, event_type, timestamp)
TTL timestamp + INTERVAL 30 DAY
SETTINGS index_granularity = 8192;

-- Alerts table
CREATE TABLE IF NOT EXISTS aiopsgpt.alerts (
    tenant_id UUID,
    alert_id UUID,
    timestamp DateTime64(3),
    resolved_at Nullable(DateTime64(3)),
    name String,
    severity LowCardinality(String),
    status LowCardinality(String),
    service LowCardinality(String),
    message String,
    labels Map(String, String),
    annotations Map(String, String),

    INDEX idx_status status TYPE set(0) GRANULARITY 4,
    INDEX idx_severity severity TYPE set(0) GRANULARITY 4,
    INDEX idx_service service TYPE bloom_filter GRANULARITY 4
)
ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (tenant_id, status, timestamp)
TTL timestamp + INTERVAL 90 DAY
SETTINGS index_granularity = 8192;

-- Materialized view for metric aggregations (hourly)
CREATE MATERIALIZED VIEW IF NOT EXISTS aiopsgpt.metrics_hourly
ENGINE = SummingMergeTree()
PARTITION BY toYYYYMM(hour)
ORDER BY (tenant_id, metric_name, service, hour)
AS SELECT
    tenant_id,
    metric_name,
    service,
    environment,
    toStartOfHour(timestamp) as hour,
    count() as sample_count,
    avg(value) as avg_value,
    min(value) as min_value,
    max(value) as max_value,
    quantile(0.50)(value) as p50,
    quantile(0.95)(value) as p95,
    quantile(0.99)(value) as p99
FROM aiopsgpt.metrics
GROUP BY tenant_id, metric_name, service, environment, hour;

-- Materialized view for log aggregations (error counts)
CREATE MATERIALIZED VIEW IF NOT EXISTS aiopsgpt.log_errors_hourly
ENGINE = SummingMergeTree()
PARTITION BY toYYYYMM(hour)
ORDER BY (tenant_id, service, hour)
AS SELECT
    tenant_id,
    service,
    level,
    toStartOfHour(timestamp) as hour,
    count() as error_count
FROM aiopsgpt.logs
WHERE level IN ('ERROR', 'FATAL', 'CRITICAL')
GROUP BY tenant_id, service, level, hour;
