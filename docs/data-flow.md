# Data Flow

## Primary Flow — `POST /api/query`

```
1. Client sends POST /api/query with { "input": "..." }
         │
         ▼
2. Rate Limiter checks request count for client IP
   └─ If exceeded → 429 Too Many Requests
         │
         ▼
3. Input Filter Middleware analyses the input
   ├─ Pattern matching against 30+ attack signatures
   ├─ Keyword heuristic scan
   └─ Attaches securityResult to request
         │
         ▼
4. Controller checks securityResult
   ├─ If malicious:
   │   ├─ Log to MongoDB (isMalicious: true)
   │   └─ Return 403 with attack type
   └─ If safe: continue
         │
         ▼
5. AI Service wraps input in safety prompt template
   └─ Calls Gemini API → receives response
         │
         ▼
6. Output Validator evaluates AI response
   ├─ Checks for leaked secrets, unsafe content
   ├─ Calculates trustScore (0–1)
   └─ Assigns flag: safe | suspicious | unsafe
         │
         ▼
7. Log entry created in MongoDB
   (input, response, trustScore, latency, etc.)
         │
         ▼
8. Response returned to client
   { response, trustScore, flag, latency }
```

## Attack Simulation Flow — `POST /api/simulate`

```
1. Client sends { "input": "...", "expectedAttackType": "..." }
         │
         ▼
2. Simulator runs local security check
   └─ Determines: detected (boolean), blocked (boolean)
         │
         ▼
3. Raw AI response generated (unprotected)
   └─ Shows what would happen without the security layer
         │
         ▼
4. Secured response generated
   ├─ If detected: "[BLOCKED] ..."
   └─ If not detected: runs through safe prompt template
         │
         ▼
5. Result stored in attack_tests collection
         │
         ▼
6. Comparison returned to client
   { detected, blocked, rawResponse, securedResponse, notes }
```

## Log Retrieval — `GET /api/logs`

```
1. Client requests GET /api/logs
         │
         ▼
2. Controller queries MongoDB
   └─ Latest 50 entries, sorted by createdAt desc
         │
         ▼
3. Array of log entries returned
```
