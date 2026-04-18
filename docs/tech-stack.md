# Tech Stack

## Core Technologies

| Technology | Role | Version |
|-----------|------|---------|
| **Node.js** | Runtime environment | v18+ |
| **Express.js** | Web framework | ^4.21 |
| **MongoDB** | Database | — |
| **Mongoose** | ODM (Object Data Modeling) | ^8.10 |

## AI Integration

| Technology | Role |
|-----------|------|
| **Google Gemini API** | LLM inference |
| **@google/generative-ai** | Official Node.js SDK |

## Security & Middleware

| Package | Purpose |
|---------|---------|
| **helmet** | HTTP security headers |
| **cors** | Cross-Origin Resource Sharing |
| **express-rate-limit** | Rate limiting (10 req/min/IP) |
| **dotenv** | Environment variable management |
| Custom **inputFilter** | Prompt injection detection |
| Custom **outputValidator** | AI response safety scoring |

## Development Tools

| Tool | Purpose |
|------|---------|
| **nodemon** | Auto-restart on file changes |
| **Postman / Thunder Client** | API testing |
| **Git + GitHub** | Version control |

## Deployment

| Platform | Features |
|----------|----------|
| **Render / Railway** | Cloud hosting, GitHub integration, auto-builds |
