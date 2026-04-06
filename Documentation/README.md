# Documentation

Technical documentation for the IT Infrastructure Audit & Risk Compliance Dashboard.

---

## Architecture Overview

```
Browser (React 18 + Vite)
        │
        │  HTTP / REST
        ▼
FastAPI Server (Python)          ← API/server.py
        │
        │  Motor (async)
        ▼
MongoDB Database
```

---

## Setup Guide

### Prerequisites

- Python 3.10+
- Node.js 18+ (Node 20+ recommended)
- MongoDB 6+ (local or Atlas)

### Backend Setup

```bash
cd API
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Edit .env
MONGO_URL=mongodb://localhost:27017
DB_NAME=it_audit_db
CORS_ORIGINS=http://localhost:3000
EMERGENT_LLM_KEY=<your-openai-key>

uvicorn server:app --reload --port 8000
```

### Frontend Setup

```bash
cd Frontend
npm install

# Edit .env
VITE_BACKEND_URL=http://localhost:8000

npm start    # http://localhost:3000
```

---

## Environment Variables

### API/.env

| Variable          | Description                        |
|-------------------|------------------------------------|
| `MONGO_URL`       | MongoDB connection string          |
| `DB_NAME`         | MongoDB database name              |
| `CORS_ORIGINS`    | Allowed frontend origins           |
| `EMERGENT_LLM_KEY`| OpenAI API key for AI analysis     |

### Frontend/.env

| Variable             | Description                    |
|----------------------|--------------------------------|
| `VITE_BACKEND_URL`   | FastAPI server base URL        |

---

## MongoDB Collections

| Collection        | Description                              |
|-------------------|------------------------------------------|
| `access_logs`     | All user access events and audit entries |
| `violations`      | Detected security violations             |
| `risk_assessments`| Per-user risk assessment results         |

---

## Risk Score Calculation

```
score = 0.0
score += failed_attempts × 0.20
score += len(privilege_changes) × 0.30
score += 0.50  if access_result == "failed"
score += 0.80  if access_result == "suspicious"
score += 0.30  if hour < 7 or hour > 19   (off-hours)
score += 0.20  if weekday >= 5             (weekend)
score = min(score, 1.0)
```

| Score Range | Risk Level |
|-------------|------------|
| 0.0 – 0.29  | Low        |
| 0.30 – 0.59 | Medium     |
| 0.60 – 0.79 | High       |
| 0.80 – 1.0  | Critical   |
