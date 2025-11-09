# Scalable Job Importer with Queue Processing & History Tracking

A production-ready, full-stack application that demonstrates enterprise-level system design for importing jobs from multiple external APIs, processing them through a Redis-backed queue, and tracking the entire import lifecycle.

## 🎯 Project Overview

This system implements a scalable job import pipeline that:

- **Fetches jobs** from multiple external RSS/XML feeds
- **Converts XML to JSON** for database storage
- **Queues jobs** using Redis + BullMQ for reliable background processing
- **Imports data** into MongoDB with intelligent deduplication and update tracking
- **Tracks history** with detailed metrics (new, updated, failed records)
- **Provides admin UI** for monitoring and triggering imports

## 🏗️ Architecture

### System Design

\`\`\`
External APIs (Jobicy, Higher Ed Jobs)
↓ (XML/RSS Feed)
┌───────────────────────────────────┐
│ Job Fetcher Service │
│ - XML to JSON Conversion │
│ - Error Handling & Retry Logic │
└──────────┬────────────────────────┘
↓
┌───────────────────────────────────┐
│ BullMQ Queue (Redis) │
│ - Job Queuing │
│ - Exponential Backoff │
│ - Concurrency Control │
└──────────┬────────────────────────┘
↓
┌───────────────────────────────────┐
│ Worker Process │
│ - Parallel Job Processing │
│ - Deduplication Logic │
│ - Batch Operations │
└──────────┬────────────────────────┘
↓
┌───────────────────────────────────┐
│ MongoDB │
│ - Jobs Collection │
│ - Import Logs Collection │
│ - Indexed for Performance │
└───────────────────────────────────┘
↑
│ (API Calls)
┌───────────────────────────────────┐
│ Next.js Admin Dashboard │
│ - Import History Viewer │
│ - Quick Stats │
│ - Manual Import Trigger │
└───────────────────────────────────┘
\`\`\`

### Key Design Decisions

1. **BullMQ + Redis**: Chose over simple message queues for:

   - Built-in retry logic with exponential backoff
   - Job persistence and recovery
   - Real-time monitoring capabilities
   - Horizontal scalability

2. **Separate Worker Process**: Enables:

   - Independent scaling of workers
   - Non-blocking main server
   - Easy load distribution

3. **MongoDB for Flexibility**: Allows:

   - Schema flexibility for different job sources
   - Built-in indexing for performance
   - Easy document-based queries

4. **Comprehensive Logging**: Full audit trail of:
   - Fetch operations
   - Import statistics
   - Failure reasons
   - Processing times

## 📋 Technologies Used

### Backend

- **Node.js + Express**: REST API server
- **TypeScript**: Type safety and developer experience
- **MongoDB + Mongoose**: Document database with ODM
- **Redis + BullMQ**: Queue management and background jobs
- **node-cron**: Scheduled jobs for hourly imports
- **xml2js**: XML to JSON parsing
- **Winston**: Structured logging

### Frontend

- **Next.js 14**: React framework with SSR
- **TypeScript**: Type-safe React components
- **Tailwind CSS**: Utility-first styling
- **SWR**: Data fetching and caching
- **Recharts**: Data visualization (ready for charts)
- **date-fns**: Date formatting and manipulation

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Redis (local or Redis Cloud)
- npm or yarn

### Installation

1. **Clone the repository**
   \`\`\`bash
   git clone <repository-url>
   cd job-importer
   \`\`\`

2. **Setup Backend**
   \`\`\`bash
   cd server
   npm install
   cp .env.example .env

# Edit .env with your MongoDB and Redis URLs

npm run build
\`\`\`

3. **Setup Frontend**
   \`\`\`bash
   cd ../client
   npm install
   cp .env.local.example .env.local

# Edit .env.local with your API URL

\`\`\`

### Running the Application

#### Option 1: Development Mode (All in One Terminal)

\`\`\`bash

# Terminal 1: Backend Server

cd server
npm run dev

# Terminal 2: Worker Process

cd server
npm run worker

# Terminal 3: Frontend

cd client
npm run dev
\`\`\`

#### Option 2: Production Mode

\`\`\`bash

# Backend

cd server
npm run build
npm start

# Worker (separate process)

npm run build
npm run worker

# Frontend

cd client
npm run build
npm start
\`\`\`

### Environment Variables

**Backend (.env)**
\`\`\`
PORT=3001
NODE_ENV=development
MONGODB_URL=mongodb://localhost:27017/job-importer
REDIS_URL=redis://localhost:6379
LOG_LEVEL=info
\`\`\`

**Frontend (.env.local)**
\`\`\`
NEXT_PUBLIC_API_URL=http://localhost:3001/api
\`\`\`

## 📊 Import History Tracking

The system tracks the following metrics for each import run:

| Metric        | Description                              |
| ------------- | ---------------------------------------- |
| **Total**     | Total number of jobs fetched from source |
| **New**       | New records created in database          |
| **Updated**   | Existing records that were updated       |
| **Failed**    | Records that failed (with error reasons) |
| **Duration**  | How long the import took (seconds)       |
| **Status**    | success, partial, or failed              |
| **Timestamp** | When the import occurred                 |

## 🔄 How the System Works

### 1. Job Fetching (Hourly Cron)

\`\`\`
Every 1 hour → Fetch from all configured job sources
→ Parse XML to JSON
→ Queue import jobs
\`\`\`

### 2. Queue Processing

\`\`\`
BullMQ Queue → Pick up job
→ Process with 2 parallel workers
→ Retry up to 3 times with exponential backoff
→ Log results
\`\`\`

### 3. Database Import

\`\`\`
For each job:
→ Check if exists (by externalId + source)
→ If exists: Update record
→ If new: Create record
→ Log success or failure
→ Create ImportLog entry with statistics
\`\`\`

### 4. Admin Dashboard

\`\`\`
Real-time updates every 5 seconds
Display import history with sortable columns
Show failure reasons on expanded rows
Manual trigger for on-demand imports
\`\`\`

## 🎯 API Endpoints

### Import Routes

- `POST /api/imports/trigger` - Manually trigger an import

  - Body: `{ sourceUrl: string }`
  - Response: `{ jobId: string, message: string }`

- `GET /api/imports/history` - Get import history
  - Response: Array of ImportLog documents (last 50)

### Stats Routes

- `GET /api/stats/summary` - Get summary statistics
  - Response: `{ totalJobs: number, totalImports: number, recentImports: [] }`

## 📈 Database Schema

### Jobs Collection

\`\`\`typescript
{
\_id: ObjectId,
title: String,
description: String,
company: String,
location: String,
jobType: String,
category: String,
salary: String,
jobUrl: String (unique),
source: String,
externalId: String,
publishedDate: Date,
deadlineDate: Date,
importLogId: ObjectId (reference),
createdAt: Date,
updatedAt: Date
}

// Indexes

- externalId + source (compound unique)
- source
- category
- company
  \`\`\`

### ImportLogs Collection

\`\`\`typescript
{
\_id: ObjectId,
sourceUrl: String,
totalFetched: Number,
totalImported: Number,
newJobs: Number,
updatedJobs: Number,
failedJobs: [{
externalId: String,
reason: String,
source: String
}],
duration: Number (milliseconds),
status: String (success|partial|failed),
createdAt: Date,
updatedAt: Date
}

// Indexes

- createdAt (descending)
- sourceUrl + createdAt (descending)
  \`\`\`

## 🔒 Error Handling & Resilience

### Retry Logic

- BullMQ automatically retries failed jobs up to 3 times
- Exponential backoff: 2s, 4s, 8s
- Failed jobs are logged with detailed error messages

### Data Validation

- XML parsing validation
- Job data type checking
- Duplicate prevention via compound indexes

### Monitoring

- All operations logged to Winston
- Separate error and combined logs
- Structured logging format with timestamps

## 🚢 Deployment

### Docker (Bonus)

\`\`\`dockerfile

# server/Dockerfile

FROM node:18-alpine
WORKDIR /app
COPY package\*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3001
CMD ["npm", "start"]
\`\`\`

- `NEXT_PUBLIC_API_URL`

### MongoDB Atlas + Redis Cloud

Replace local URLs with cloud providers:

- MongoDB Atlas: `mongodb+srv://...`
- Redis Cloud: `redis://:password@host:port`

## 🧪 Testing

\`\`\`bash

# Backend tests

cd server
npm test

# Frontend tests

cd client
npm test
\`\`\`

## 📚 Project Structure

\`\`\`
job-importer/
├── client/ # Next.js Frontend
│ ├── app/
│ │ ├── layout.tsx # Root layout
│ │ ├── page.tsx # Dashboard page
│ │ └── globals.css # Global styles
│ ├── components/
│ │ ├── Header.tsx # Page header
│ │ ├── QuickStats.tsx # Stats cards
│ │ ├── ImportTrigger.tsx # Manual import form
│ │ ├── ImportHistory.tsx # History view
│ │ ├── ImportHistoryTable.tsx # Table component
│ │ ├── ImportHistoryRow.tsx # Row component
│ │ ├── StatsCard.tsx # Stat card component
│ │ └── LoadingSpinner.tsx # Loading indicator
│ ├── lib/
│ │ └── api.ts # API client
│ ├── package.json
│ ├── tsconfig.json
│ ├── next.config.js
│ └── postcss.config.js
│
├── server/ # Node.js Backend
│ ├── src/
│ │ ├── config/
│ │ │ ├── database.ts # MongoDB connection
│ │ │ ├── redis.ts # Redis connection
│ │ │ └── logger.ts # Winston logger setup
│ │ ├── models/
│ │ │ ├── Job.ts # Job schema & model
│ │ │ └── ImportLog.ts # ImportLog schema & model
│ │ ├── routes/
│ │ │ ├── importRoutes.ts # Import API routes
│ │ │ └── statsRoutes.ts # Stats API routes
│ │ ├── controllers/
│ │ │ ├── importController.ts # Import endpoint handler
│ │ │ └── statsController.ts # Stats endpoint handler
│ │ ├── services/
│ │ │ ├── jobFetcherService.ts# XML fetching & parsing
│ │ │ └── importService.ts # Database import logic
│ │ ├── queues/
│ │ │ └── jobQueue.ts # BullMQ queue setup
│ │ ├── workers/
│ │ │ └── jobWorker.ts # Background job worker
│ │ ├── cron/
│ │ │ └── jobFetcher.ts # Scheduled fetch tasks
│ │ ├── types/
│ │ │ └── index.ts # TypeScript interfaces
│ │ └── index.ts # Main server file
│ ├── package.json
│ ├── tsconfig.json
│ └── .env.example
│
└── README.md
\`\`\`

## 📞 Support & Troubleshooting

### Common Issues

**MongoDB Connection Error**

- Verify MongoDB is running: `mongod`
- Check connection string in .env
- For Atlas, whitelist your IP

**Redis Connection Error**

- Verify Redis is running: `redis-server`
- Check Redis URL in .env
- For Redis Cloud, verify password and host

**Imports Not Processing**

- Check worker is running: `npm run worker`
- View logs in `server/logs/` directory
- Verify BullMQ queue is receiving jobs

**Frontend Not Loading Data**

- Check backend is running on correct port
- Verify API URL in `.env`
- Check browser console for CORS errors

## 🎓 Learning Outcomes

This project demonstrates:

1. **System Design**: Scalable architecture with separation of concerns
2. **Queue Processing**: Reliable background job handling with Redis
3. **Data Validation**: XML parsing and schema validation
4. **Error Handling**: Comprehensive error tracking and retry logic
5. **Monitoring**: Logging and import tracking
6. **Full-Stack Development**: Backend services + frontend UI
7. **Database Design**: Efficient indexing and query optimization
