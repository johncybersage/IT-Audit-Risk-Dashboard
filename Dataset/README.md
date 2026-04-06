# Dataset

This folder contains sample data definitions and schema documentation for the IT Infrastructure Audit Dashboard.

## Sample Data Overview

Generated via `POST /api/generate-sample-data` — seeds MongoDB with 1,200 realistic access log events.

### Access Log Schema

| Field                    | Type     | Description                                      |
|--------------------------|----------|--------------------------------------------------|
| `id`                     | string   | Unique log entry UUID                            |
| `user_id`                | string   | User identifier (USR001–USR010)                  |
| `username`               | string   | Display name (e.g. john.doe)                     |
| `user_role`              | enum     | admin / user / manager / auditor / guest         |
| `access_time`            | datetime | UTC timestamp of the access event                |
| `ip_address`             | string   | Source IP address                                |
| `location`               | string   | Geographic location of access                    |
| `resource_accessed`      | string   | Target IT system (e.g. Financial Database)       |
| `access_result`          | enum     | success / failed / suspicious                    |
| `session_duration_minutes` | int    | Duration of successful session                   |
| `failed_attempts`        | int      | Number of failed attempts before this event      |
| `privilege_changes`      | array    | List of privilege changes applied                |
| `is_violation`           | bool     | Whether this event triggered a violation         |
| `violation_type`         | enum     | Type of violation detected                       |
| `risk_score`             | float    | Calculated risk score (0.0–1.0)                  |

### Simulated Users

| User ID | Username        | Role    |
|---------|-----------------|---------|
| USR001  | john.doe        | Admin   |
| USR002  | jane.smith      | User    |
| USR003  | mike.johnson    | Manager |
| USR004  | sarah.wilson    | Auditor |
| USR005  | david.brown     | User    |
| USR006  | emma.davis      | Manager |
| USR007  | robert.clark    | User    |
| USR008  | lisa.white      | Admin   |
| USR009  | james.taylor    | User    |
| USR010  | maria.garcia    | Auditor |

### IT Systems in Scope

- Financial Database
- HR System
- Customer CRM
- Admin Panel
- Audit Logs
- Payroll System
- Document Management
- Email Server
- VPN Gateway
- Backup System
- Security Console
- Development Server
