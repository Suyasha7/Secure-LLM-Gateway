

---

# **📄 SYSTEM ARCHITECTURE DOCUMENT**

## **Secure AI API with Threat Modeling & Validation**

---

# **1\. 🧠 System Overview**

The system is designed as a secure middleware layer between user input and AI model inference.

Its purpose is to:

* prevent malicious inputs  
* validate AI outputs  
* ensure trust, safety, and auditability

---

## **🔷 High-Level Architecture**

Client (Postman)

       ↓

Express API Server

       ↓

\[ Input Security Layer \]

       ↓

\[ AI Service (Gemini API) \]

       ↓

\[ Output Validation Layer \]

       ↓

\[ Logging & Audit System \]

       ↓

Response to Client

---

# **2\. 🧩 System Components**

---

## **🔹 2.1 API Gateway (Express Server)**

### **Responsibility:**

* Handle incoming HTTP requests  
* Route requests to controllers

### **Key Endpoints:**

* POST /api/query  
* POST /api/simulate  
* GET /api/logs  
* GET /api/health

---

## **🔹 2.2 Input Security Layer 🔐**

### **Purpose:**

Detect and block malicious user inputs before reaching AI.

### **Mechanism:**

* Rule-based keyword detection  
* Pattern matching

### **Example Detection:**

* “ignore previous instructions”  
* “reveal system prompt”  
* “bypass safety”

### **Output:**

{

 "isMalicious": true,

 "type": "prompt\_injection"

}

---

## **🔹 2.3 AI Service Layer 🤖**

### **Purpose:**

Interface with Gemini API for AI inference.

### **Responsibilities:**

* Send sanitized input  
* Receive AI response  
* Handle API errors

---

## **🔹 2.4 Output Validation Layer ⚠️**

### **Purpose:**

Evaluate AI-generated responses for safety and reliability.

### **Checks:**

* Unsafe keywords  
* Irrelevant or abnormal responses

### **Output:**

{

 "trustScore": 0.82,

 "flag": "safe"

}

---

## **🔹 2.5 Logging & Audit System 📜**

### **Purpose:**

Store all interactions for traceability and analysis.

### **Data Stored:**

* input  
* AI response  
* attack detection  
* trust score  
* latency

### **Database:**

* MongoDB

---

## **🔹 2.6 Rate Limiter 🚦**

### **Purpose:**

Prevent abuse and excessive API usage.

### **Strategy:**

* Max 10 requests per minute per IP

---

## **🔹 2.7 Attack Simulation Module 🧪**

### **Purpose:**

Evaluate system robustness against adversarial inputs.

### **Features:**

* Simulate attacks  
* Compare:  
  * raw AI behavior  
  * secured system behavior

---

## **🔹 2.8 Threat Model (Documentation Layer)**

### **Purpose:**

Define:

* attack types  
* risks  
* mitigation strategies

---

# **3\. 🔄 Data Flow**

---

## **🔹 Primary Flow (**/api/query**)**

### **Step-by-step:**

1. User sends input  
2. API receives request  
3. Input Security Layer checks input  
   * If malicious → block  
4. Safe input sent to AI  
5. AI returns response  
6. Output Validation evaluates response  
7. Log stored in MongoDB  
8. Response returned to user

---

## **🔹 Attack Flow (**/api/simulate**)**

1. Input received  
2. Security check performed  
3. Raw AI response generated (optional)  
4. Detection vs expected compared  
5. Result stored in DB  
6. Response returned

---

# **4\. 🗄️ Database Architecture**

---

## **🔹 Collection:** logs

Stores system activity.

Fields:

* userInput  
* sanitizedInput  
* aiResponse  
* isMalicious  
* attackType  
* trustScore  
* responseFlag  
* latency  
* createdAt

---

## **🔹 Collection:** attack\_tests

Stores attack simulation results.

Fields:

* input  
* expectedAttackType  
* detected  
* blocked  
* notes  
* createdAt

---

## **🔹 Indexing Strategy**

* createdAt → fast retrieval  
* isMalicious → attack filtering  
* attackType → analysis

---

# **5\. ⚙️ Backend Architecture**

---

## **🔹 Type: Monolithic (Modular)**

### **Structure:**

routes → controllers → services → middleware → models

---

## **🔹 Key Modules:**

* Routes: API endpoints  
* Controllers: request handling logic  
* Services: core logic (AI, validation)  
* Middleware: security layers  
* Models: database schemas

---

# **6\. 🔐 Security Architecture (Core Design)**

---

## **🛡️ Defense-in-Depth Strategy**

Multiple layers ensure no single failure compromises the system.

---

### **🔹 Layer 1 — Input Security**

* Blocks malicious prompts

---

### **🔹 Layer 2 — Rate Limiting**

* Prevents abuse

---

### **🔹 Layer 3 — AI Isolation**

* Controlled input to model

---

### **🔹 Layer 4 — Output Validation**

* Detects unsafe outputs

---

### **🔹 Layer 5 — Logging & Audit**

* Tracks all actions

---

### **🔹 Layer 6 — Attack Simulation**

* Validates system effectiveness

---

# **7\. 📈 Scalability Strategy**

---

* Stateless API design  
* Modular architecture  
* MongoDB indexing  
* Rate limiting for load control

---

# **8\. ⚡ Performance Considerations**

---

* Target latency overhead: \< 300 ms  
* Async processing where possible  
* Efficient DB queries

---

# **9\. 🚀 Deployment Architecture**

---

## **Platform:**

* Render / Railway

## **Setup:**

* GitHub integration  
* Environment variables  
* Cloud deployment

---

# **10\. 🧠 Design Principles**

---

### **✅ Security-first design**

### **✅ Modular architecture**

### **✅ Observability (logging)**

### **✅ Research-oriented evaluation**

### **✅ Simplicity over over-engineering**

---

# **11\. 🏁 Conclusion**

This system provides a practical implementation of trustworthy AI infrastructure, combining:

* security  
* validation  
* monitoring  
* evaluation

It demonstrates how AI systems can be made safer and more reliable for real-world deployment.

