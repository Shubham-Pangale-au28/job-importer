# System Architecture & Design Decisions

## Executive Summary

This document details the architectural decisions, trade-offs, and scalability considerations for the Job Importer system.

## 1. High-Level Architecture

### Three-Tier Architecture

\`\`\`
┌─────────────────────────────────────────────────┐
│ Admin Dashboard │
│ (Next.js React Frontend - Real-time Updates) │
└──────────────────┬──────────────────────────────┘
│ REST API (HTTP)
┌──────────────────▼──────────────────────────────┐
│ API Server (Express) │
│ - Request routing │
│ - Authentication (future) │
│ - Rate limiting (future) │
└──────────────────┬──────────────────────────────┘
│
┌──────────┴──────────┐
│ │
┌───▼────────┐ ┌──────▼────────┐
│ Data │ │ Background │
│ Layer │ │ Processing │
└────────────┘ └───────────────┘
│ │
┌───▼────────┐ ┌──────▼────────┐
│ MongoDB │ │ Redis Queue │
│ │ │ + BullMQ │
└────────────┘ └───────────────┘
\`\`\`

## 2. Component Design

### 2.1 Frontend (Next.js Admin Dashboard)

**Purpose**: Provide real-time visibility into import operations

**Key Features**:

- Import history table with sortable columns
- Live statistics dashboard
- Manual import triggering
- Expandable rows for failure details

**Design Rationale**:

- Server-side rendering for better SEO
- Static generation where possible for performance
- SWR for client-side data fetching with built-in caching
- Responsive design for mobile/tablet access

**Scalability**:

- Horizontal scaling via Vercel Edge Functions
- CDN distribution of static assets
- Efficient API calls with 5-second refresh intervals

### 2.2 Backend API Server

**Purpose**: REST API gateway for frontend requests

**Key Responsibilities**:
\`\`\`
/api/imports/trigger → Queue a new import job
/api/imports/history → Fetch recent import logs
/api/stats/summary → Get dashboard statistics
/health → Health check endpoint
\`\`\`

**Design Rationale**:

- Lightweight Express server without database queries on main thread
- Immediate job queueing without waiting for processing
- Separation of concerns: API vs. processing

**Scalability**:

- Stateless design allows horizontal scaling
- Load balancer friendly (no session affinity needed)
- Can run on serverless or containerized platforms

### 2.3 Background Worker Process

**Purpose**: Process queued import jobs

**Key Workflow**:
\`\`\`

1. Worker polls BullMQ queue (Redis)
2. Retrieves job: fetch + import for one source
3. Fetches jobs from external API
4. Parses XML → JSON
5. Deduplicates by externalId + source
6. Imports to MongoDB (new/update/fail tracking)
7. Logs results to ImportLog collection
8. Acknowledges completion to BullMQ
   \`\`\`

**Design Rationale**:

- Separate process allows independent scaling
- Configurable concurrency (default: 2 parallel jobs)
- Automatic retry with exponential backoff
- Failed jobs logged with detailed error messages

**Scalability**:

- Can deploy multiple worker instances
- Each worker independently connects to Redis queue
- Redis ensures no duplicate processing via queue locks

### 2.4 Database Layer

#### MongoDB Schema Design

**Jobs Collection**:
\`\`\`javascript
// Compound unique index on (externalId, source)
// Prevents duplicates while allowing same ID from different sources
db.jobs.createIndex({ externalId: 1, source: 1 }, { unique: true })

// Single indexes for queries
db.jobs.createIndex({ source: 1 })
db.jobs.createIndex({ category: 1 })
db.jobs.createIndex({ company: 1 })
\`\`\`

**Why this approach?**

- Jobs are identified by externalId + source combination
- Same job ID can exist from different sources (different content)
- Enables efficient filtering by category, company, source

**ImportLogs Collection**:
\`\`\`javascript
// Compound index for efficient history queries
db.importLogs.createIndex({ sourceUrl: 1, createdAt: -1 })
db.importLogs.createIndex({ createdAt: -1 })
\`\`\`

**Why this approach?**

- Sorting by createdAt is primary query pattern
- Filtering by sourceUrl with time range is secondary
- Compound index accelerates both operations

#### Data Model Decisions

1. **Denormalization**: ImportLog stores failedJobs array instead of separate collection

   - Reason: Atomic updates, faster queries, fixed-size arrays

2. **Soft deletes**: No deletion of jobs, only creation/updates

   - Reason: Audit trail preservation, accidental deletion prevention

3. **Timestamps**: All documents have createdAt/updatedAt
   - Reason: Audit trail, replay capability, data recovery

### 2.5 Queue System (Redis + BullMQ)

**Why Redis + BullMQ?**

| Feature     | Queue | Process                 |
| ----------- | ----- | ----------------------- |
| Persistence | ✅    | Survives crashes        |
| Retries     | ✅    | Auto retry with backoff |
| Concurrency | ✅    | Configurable workers    |
| Monitoring  | ✅    | Job status tracking     |
| Performance | ✅    | In-memory operations    |

**Job Flow**:
\`\`\`

1. API receives /trigger request
2. Adds job to BullMQ: { sourceUrl, timestamp }
3. Returns jobId to client immediately
4. Worker picks up from queue
5. Processes independently
6. On success: Job marked complete, log saved
7. On failure (up to 3 times): Retry with backoff
8. After max retries: Job marked failed, logged
   \`\`\`

**Configuration**:
\`\`\`typescript
{
attempts: 3,
backoff: {
type: 'exponential',
delay: 2000 // 2s, 4s, 8s
},
removeOnComplete: false // Keep for history
}
\`\`\`

## 3. Data Flow Diagrams

### 3.1 Import Flow (Normal Path)

\`\`\`
User clicks "Trigger Import"
↓
POST /api/imports/trigger
↓
API validates sourceUrl
↓
queue.add('fetch-and-import', { sourceUrl })
↓
[Immediate Response: jobId returned to user]
↓
BullMQ stores job in Redis
↓
Worker sees queued job
↓
fetchJobsFromAPI(sourceUrl)
├─→ HTTP GET sourceUrl
├─→ Parse XML response
├─→ Extract jobs array
└─→ Return FetchedJob[]
↓
importJobsToDatabase(jobs, sourceUrl)
├─→ Loop through each job
├─→ Check if exists by (externalId, source)
├─→ If exists: Update record
├─→ If new: Create record
├─→ On DB error: Add to failedJobs[]
└─→ Continue to next job
↓
Create ImportLog entry with stats
↓
Return result to BullMQ
↓
[Job marked as complete]
↓
Dashboard refreshes and displays new log
\`\`\`

### 3.2 Error Handling Flow

\`\`\`
Job processing starts
↓
[ERROR occurs]
↓
Catch and log error
↓
Is retry count < 3?
├─→ YES: Schedule retry with backoff
│ └─→ 2s, 4s, 8s delays
├─→ NO: Mark as failed
│ └─→ Log to ImportLog
│ └─→ Store in failedJobs[]
└─→ Dashboard shows failure with reason
\`\`\`

## 4. Scalability Considerations

### Horizontal Scaling

**Current**: Single server, single worker
**Future**: Multiple servers, multiple workers

\`\`\`
┌─────────────────────────────────────────┐
│ Load Balancer │
└────────┬───────────────────┬────────────┘
│ │
┌────▼──┐ ┌───▼───┐
│API #1 │ │API #2 │
└────────┘ └───────┘
│ │
└─────────┬─────────┘
│ (Shared)
┌──────────▼──────────┐
│ Redis Cluster │
│ Shared Queue │
└──────────┬──────────┘
┌─────────┼─────────┐
│ │ │
┌────▼──┐ ┌──▼───┐ ┌──▼───┐
│Worker │ │Worker│ │Worker│
│ #1 │ │ #2 │ │ #3 │
└───────┘ └──────┘ └──────┘
│ │ │
└─────────┬─────────┘
│
┌──────────▼──────────┐
│ MongoDB Cluster │
│ (Replica Set) │
└─────────────────────┘
\`\`\`

### Performance Optimization

1. **Database Indexing**: Compound indexes on frequently queried fields
2. **Connection Pooling**: MongoDB connection pooling (default 10-100)
3. **Redis Optimization**: Pipeline commands for batch operations
4. **API Caching**: SWR with 5-second refresh intervals
5. **Batch Processing**: Import multiple jobs in single transaction

### Resource Estimation

**For 1M jobs/month**:

- MongoDB: 2GB storage (10 years retention)
- Redis: 500MB (queue history)
- CPU: 2-4 cores (workers + API)
- Memory: 4GB (Node processes + Redis)

## 5. Security Considerations

### Current Implementation

- Input validation for XML parsing
- Unique indexes prevent duplicate imports
- Detailed error logging for debugging

### Future Enhancements

- [ ] API authentication (JWT tokens)
- [ ] Rate limiting per user/IP
- [ ] Data encryption at rest
- [ ] Audit logging for all modifications
- [ ] Role-based access control (RBAC)

## 6. Monitoring & Observability

### Current Logging

- Winston structured logging
- Separate error and combined logs
- Timestamp, level, and metadata

### Future Enhancements

- [ ] Prometheus metrics export
- [ ] Grafana dashboards
- [ ] Distributed tracing (Jaeger)
- [ ] Alert thresholds for failures
- [ ] Performance APM tracking

## 7. Cost Analysis

### Infrastructure Costs (AWS Estimate)

| Component         | Cost           | Notes             |
| ----------------- | -------------- | ----------------- |
| EC2 (t3.medium)   | $35/month      | API + Worker      |
| RDS MongoDB       | $50/month      | 10GB storage      |
| ElastiCache Redis | $20/month      | 1GB cache         |
| CloudFront        | $5/month       | CDN for frontend  |
| **Total**         | **$110/month** | For ~1M ops/month |

### Optimization Strategies

- Use spot instances for workers (50% savings)
- MongoDB Atlas free tier for development
- Redis Cloud free tier for small workloads
- CloudFront for static asset delivery

## 8. Technology Choices Rationale

### Why Not Message Queues (SQS, RabbitMQ)?

✗ No built-in retry logic
✗ No job priority support
✗ Separate monitoring system needed

**Why BullMQ?**
✅ Redis-backed (already needed for caching)
✅ Built-in retries, delays, priorities
✅ Job persistence and recovery
✅ Better for this scale (< 100k jobs/month)

### Why Not Microservices (Kafka)?

✗ Over-engineered for current scale
✗ Increased operational complexity
✗ Higher latency for small workloads

**Why Monolithic?**
✅ Simpler deployment and debugging
✅ Sufficient for current scale
✅ Easy to extract to microservices later

### Why Not Serverless (Lambda)?

✗ Cold start latency
✗ 15-minute timeout limit
✗ XML parsing library size issues

**Why Containers + VMs?**
✅ Predictable performance
✅ Full control over dependencies
✅ Horizontal scaling straightforward

## 9. Migration & Evolution Path

### Phase 1 (Current): Monolithic + Single Worker

- Single Express server
- Single worker process
- Local MongoDB/Redis

### Phase 2: Multi-region + Clustering

- Multiple API servers behind load balancer
- Redis Cluster for queue distribution
- MongoDB Replica Set for HA

### Phase 3: Microservices (Optional)

- Separate Fetcher service (run every hour)
- Separate Worker service (dynamic scaling)
- Separate API service (vertical scaling)
- Message bus for service communication

### Phase 4: Serverless (Optional)

- AWS Lambda for workers (pay per execution)
- API Gateway for REST endpoints
- DynamoDB for logging
- SQS for queueing

## 10. Disaster Recovery

### Backup Strategy

\`\`\`
MongoDB → Daily automated backups to S3
Redis → Rebuilt from MongoDB on startup
Logs → CloudWatch/S3 long-term storage
\`\`\`

### Recovery Procedures

\`\`\`
Database failure → Restore from latest backup
Redis failure → Rebuild from database
API server failure → Auto-failover to standby
Worker failure → BullMQ retries queued jobs
\`\`\`
