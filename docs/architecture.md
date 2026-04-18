# System Architecture

## Overview

SecureLLM Gateway follows a **modular monolithic** architecture with clear separation of concerns. Every request passes through a multi-layered security pipeline before reaching the AI model.

## Component Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                     Express API Server                       │
│                                                              │
│  ┌──────────┐  ┌──────────────┐  ┌────────────────────────┐ │
│  │  Helmet   │  │    CORS      │  │   Rate Limiter         │ │
│  │ (Headers) │  │              │  │  (10 req/min/IP)       │ │
│  └────┬─────┘  └──────┬───────┘  └────────┬───────────────┘ │
│       └───────────┬────┘                   │                 │
│                   ▼                        │                 │
│  ┌────────────────────────────────────┐    │                 │
│  │         API Routes                 │◄───┘                 │
│  │  /api/query  /api/simulate         │                      │
│  │  /api/logs   /api/health           │                      │
│  └────────────────┬───────────────────┘                      │
│                   ▼                                          │
│  ┌────────────────────────────────────┐                      │
│  │       Input Security Layer         │                      │
│  │  (Pattern matching, keyword scan)  │                      │
│  └────────────────┬───────────────────┘                      │
│                   ▼                                          │
│  ┌────────────────────────────────────┐                      │
│  │        AI Service (Gemini)         │                      │
│  │  (Controlled prompt template)      │                      │
│  └────────────────┬───────────────────┘                      │
│                   ▼                                          │
│  ┌────────────────────────────────────┐                      │
│  │      Output Validation Layer       │                      │
│  │  (Trust scoring, flag assignment)  │                      │
│  └────────────────┬───────────────────┘                      │
│                   ▼                                          │
│  ┌────────────────────────────────────┐                      │
│  │      Logging & Audit (MongoDB)     │                      │
│  └────────────────────────────────────┘                      │
└──────────────────────────────────────────────────────────────┘
```

## Security Layers (Defense-in-Depth)

| Layer | Component | Purpose |
|-------|-----------|---------|
| 1 | Rate Limiter | Prevents abuse and DoS |
| 2 | Input Filter | Blocks prompt injection attacks |
| 3 | AI Isolation | Controlled prompt template prevents instruction override |
| 4 | Output Validator | Detects leaked secrets and unsafe content |
| 5 | Audit Logger | Full traceability of every interaction |
| 6 | Attack Simulator | Validates system effectiveness |

## Database Collections

- **`logs`** — Every API interaction with input, response, trust score, latency
- **`attack_tests`** — Attack simulation results with raw vs secured comparison
