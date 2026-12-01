# Multi-Agent Adversarial Problem-Solving System
**Optimized Cloud Architecture, API Strategy & Team Work Division**

> **Project Stack Updates:**
> - **Cloud-Only Execution:** All local LLM / Ollama references have been removed. Every environment—development, testing, benchmarking, and live demos—runs exclusively on cloud LLM APIs.
> - **Database:** All relational persistence and debate history use **Neon** (Serverless PostgreSQL) with Prisma ORM.
> - **Stack Simplification:** Replaced bidirectional **WebSockets** with **Server-Sent Events (SSE)** (`GET /api/sessions/:id/stream`) for real-time phase and agent updates, reducing backend connection overhead while keeping live streaming intact.

---

## 1. Executive Summary

The original architecture of the Multi-Agent Adversarial Problem-Solving System utilizes 8 distinct LLM agents across 7 pipeline phases. While theoretically sound, executing 8 separate agents across multiple re-debate rounds consumes excessive API calls, rapidly exhausts free-tier rate limits (RPM/RPD/TPM), and forces the team to juggle multiple API keys[cite: 1].

This document defines a streamlined, zero-accuracy-loss optimization plan that:

* **Consolidates Architecture:** Reduces the framework from 8 agents down to 4 core agents (a 50% reduction in LLM calls per round) while preserving all four foundational research pillars: Multi-Agent Debate, LLM Red-Teaming, Step-Wise Process Verification (PRMs), and Formal Selective Abstention[cite: 1].
* **Eliminates Key Sprawl:** Consolidates access down to **1 primary free-tier cloud API key + 1 fallback cloud API key**, supported by Redis response caching, BullMQ rate limiting, and deterministic code-based scoring[cite: 1, 3].
* **Uses Cloud Persistence & Streamlined Transport:** Persists structured debate state, round histories, and evaluation records in **Neon PostgreSQL**, and streams live execution updates over **Server-Sent Events (SSE)**.
* **Structured Team Division:** Divides the complete implementation evenly across 2 Teams (2 members per team; 4 members total) with clear individual responsibilities, deliverables, and integration contracts[cite: 1].

---

## 2. Agent Reduction Plan (8 Agents to 4 Core Agents)

### Why Accuracy Is Preserved
Research on Degeneration-of-Thought (DoT) and Martingale limits in multi-agent debate shows that accuracy gains come from role separation between Generation, Adversarial Falsification, and Independent Verification—not from splitting preliminary drafting into four separate LLM calls[cite: 2]. Merging sequential drafting roles (`Analyzer + Research + Engineer`) into structured multi-section JSON outputs removes redundant context passing and token overhead without sacrificing reasoning depth[cite: 2]. Meanwhile, keeping the Critic, Red-Team, and Verification/Judge roles independent prevents sycophancy and commitment bias[cite: 2].

### Consolidated Agent Mapping Table

| New Streamlined Agent | Merged Original Agents | Primary Responsibility | Temperature | Output Schema |
| :--- | :--- | :--- | :--- | :--- |
| **1. Solution Architect Agent** | Problem Analyzer + Research Agent + Engineer Agent | Decomposes raw query into subproblems/constraints, retrieves domain methodology, and outputs a complete technical architecture proposal in a single structured pass. | `0.6–0.7` | `JSON: { subproblems, constraints, methodology, architecture_proposal }` |
| **2. Feasibility & Critic Agent** | Analyst Agent + Critic Agent | Evaluates cost, scalability, and real-world trade-offs while actively challenging logical contradictions and hidden assumptions in the Architect's proposal (preserves true multi-agent debate). | `0.5` | `JSON: { risk_matrix, feasibility_score, logical_flaws, counterarguments }` |
| **3. Adversarial Red-Team Agent** | Red-Team Agent (Unchanged) | Dedicated exclusively to falsifying the leading candidate via targeted edge-case, class imbalance, data leakage, security, and scalability attacks. | `0.7–0.8` | `JSON: { attack_vectors: [{ category, description, severity, impact }] }` |
| **4. Verification & Judge Agent** | Judge Agent + Verification Agent | Neutral arbiter that scores proposals across technical/feasibility/security axes and performs step-wise PRM verification on each Red-Team attack to filter out false positives. | `0.1` (Deterministic) | `JSON: { criteria_scores, verified_attacks: [{ attack_id, valid, step_reasoning }] }` |[cite: 2, 3]

### Pipeline Execution Impact (Per Problem Run)
* **Original 8-Agent Design:** 8+ LLM calls in Round 1, plus 6–8 calls per re-debate round (up to ~24 calls per query)[cite: 3].
* **Optimized 4-Agent Design:** 4 LLM calls in Round 1, plus 3–4 calls per re-debate round (capped at 2 re-debate rounds = maximum 10–12 calls per query, or as few as 4 calls when Round 1 passes the Survival Score threshold)[cite: 3].
* **Net Savings:** 50% to 65% reduction in API calls and token consumption with identical theoretical coverage of all 12 base papers[cite: 3].

---

## 3. Cloud Free-Tier API Key & Quota Optimization Strategy

To prevent `"rate limit exceeded"` failures during development, testing, benchmarking, and final demo runs, do not assign separate API keys to individual agents[cite: 3]. Instead, implement the following cloud-first quota protection architecture:

1. **Unified Cloud LLM Gateway (1 Primary Key + 1 Fallback Key)**
   * Route all 4 agents through a single TypeScript `LLMService` wrapper in the Node.js orchestrator[cite: 3].
   * **Primary Cloud Free Provider:** Google Gemini API Free Tier (`gemini-2.5-flash` for Architect/Critic/Red-Team and `gemini-2.5-flash-lite` or `gemini-2.5-flash` for fast structured verification), or Groq Free Tier (`llama-3.3-70b-versatile`)[cite: 3].
   * **Automatic Cloud Fallback Key:** Configure 1 secondary free-tier cloud provider key (e.g., OpenRouter free tier or Groq if Gemini is primary)[cite: 3]. If the primary key returns `HTTP 429` (Rate Limit), the wrapper automatically fails over to the secondary cloud provider without crashing the pipeline[cite: 3].
   * **Differentiation via Prompts, Not Keys:** Each agent is differentiated purely by its isolated system prompt, temperature setting, and strict JSON output schema[cite: 3].

2. **Cloud-Only Execution Mode (`LLM_MODE=cloud`)**
   * All runs use `LLM_MODE=cloud` against the configured primary and fallback cloud APIs—no local LLMs or local model servers are used anywhere in the stack[cite: 3].

3. **Redis Semantic/Hash Response Caching & Replay Mode**
   * Before making any external cloud API call, hash `(agentRole + problemStatement + injectedConstraints + roundNumber)` and check Redis[cite: 3].
   * If a cached response exists, return it immediately (`0` API calls)[cite: 3]. This allows the team to re-run and debug the frontend, Neon database logging, and survival score math repeatedly without burning free-tier quota[cite: 3].

4. **BullMQ Rate-Limiting & Exponential Backoff**
   * Configure BullMQ's built-in rate limiter on the agent worker queue (e.g., `limiter: { max: 10, duration: 60000 }` for 10 requests per minute)[cite: 3].
   * Enable automatic exponential backoff retries (`attempts: 3, backoff: { type: 'exponential', delay: 5000 }`) so burst requests smoothly queue instead of triggering `429` errors[cite: 3].

5. **Deterministic Code-Based Survival Score & Abstention (`0` API Calls)**
   * Never use an LLM call to compute the final math or decide whether to re-debate or abstain[cite: 4].
   * Execute the Survival Score formula directly in TypeScript inside the Orchestrator[cite: 4]:

     $$S(y^*) = (0.30 \times \text{TechnicalCorrectness}) + (0.40 \times \text{FeasibilityScalability}) + (0.30 \times \text{SecurityRobustness}) - \text{VerifiedAttackPenalty}$$

   * Apply the Decision Rule deterministically[cite: 4]:
     * If $S(y^*) \ge 75$ AND `0` Valid Critical Attacks $\rightarrow$ **SOLUTION APPROVED** (Early Exit)[cite: 4]
     * Else if `round < maxRounds (2)` $\rightarrow$ Inject verified attacks as hard constraints and trigger **RE-DEBATE**[cite: 4]
     * Otherwise $\rightarrow$ Return **STATUS: NO RELIABLE SOLUTION FOUND** (Formal Abstention)[cite: 4]

6. **Strict Token Budgeting & Context Pruning**
   * Pass only structured JSON summaries (not full raw chat transcripts) between agents[cite: 4].
   * Enforce `max_tokens` caps per agent (e.g., `800` tokens for Architect, `500` for Critic/Red-Team, `400` for Verifier) to stay comfortably within free-tier TPM (Tokens Per Minute) ceilings[cite: 4].

---

## 4. Team & Individual Work Division (2 Teams, 4 Members)

The project is split cleanly along the Backend/AI Engine and Frontend/Analytics/Documentation boundary so both teams can develop in parallel using agreed JSON API contracts[cite: 4].

### TEAM 1: Core AI Engine, Orchestrator & Benchmarking (2 Members)
**Team Mission:** Build the resilient Node.js/TypeScript 4-agent execution engine, implement the cloud free-tier API quota protection layer, persist all debate states in **Neon PostgreSQL** and Redis, and run empirical accuracy benchmarks[cite: 4].

* **Member 1 — Orchestrator, Queue & API Optimization Lead**
  * **Primary Focus:** Backend infrastructure, state machine orchestration, Neon database persistence, and cloud API rate-limit survival[cite: 4].
  * **Responsibilities:**
    1. Build the unified cloud `LLMService` gateway (`LLM_MODE=cloud`) with 1 primary cloud API key and 1 automatic fallback cloud key on `HTTP 429`[cite: 3, 4].
    2. Implement the asynchronous execution graph orchestrator in Node.js + TypeScript managing state transitions across Phases 1 to 7 ($\text{Decomposition} \rightarrow \text{Proposal} \rightarrow \text{Critique} \rightarrow \text{Red-Team} \rightarrow \text{Verification} \rightarrow \text{Re-Debate/Terminal}$)[cite: 5].
    3. Set up Redis + BullMQ job queues with strict RPM rate limiting, exponential backoff retries, and hash-based response caching/replay mode[cite: 3, 5].
    4. Design and maintain the **Neon PostgreSQL** + Prisma ORM schema to store debate sessions, agent outputs, verified attacks, survival scores, and round histories[cite: 5].
    5. Expose REST endpoints (submit problem, fetch history, fetch session replay) and a **Server-Sent Events (SSE)** stream emitting real-time phase transitions to Team 2's frontend[cite: 5].
  * **Key Deliverables:** Working backend API server, Unified Cloud LLM Gateway with fallback/caching, BullMQ worker queue, Neon + Prisma DB schema, and OpenAPI/SSE payload contract document[cite: 5].

* **Member 2 — Adversarial Prompting, Verification & Benchmarking Lead**
  * **Primary Focus:** Agent intelligence, accuracy preservation, mathematical scoring, and research validation[cite: 5].
  * **Responsibilities:**
    1. Design, test, and refine the system prompts and strict JSON schemas for all 4 Consolidated Agents (Solution Architect, Feasibility & Critic, Adversarial Red-Team, Verification & Judge) to ensure zero accuracy loss compared to the 8-agent design[cite: 5].
    2. Implement the Constraint Injection Engine (converting verified Red-Team attacks into mandatory negative constraints for Re-Debate rounds) and context pruning logic[cite: 5].
    3. Code the deterministic Survival Score Calculator & Formal Abstention Gate in TypeScript (including early-exit logic and round caps)[cite: 5].
    4. Build and run the Python Benchmarking Harness evaluating Single LLM CoT vs. Standard Debate vs. the 4-Agent Proposed System across subsets of MATH, GSM8K, ProcessBench, and MADBench[cite: 5].
    5. Compute empirical metrics: Critical Error Detection Rate (CEDR), False Rejection Rate (FRR), Refusal Precision on unsolvable inputs, and Accuracy vs. Token Cost curves[cite: 5].
  * **Key Deliverables:** Prompt library & JSON validators, Survival Score & Constraint Injection module, Python evaluation scripts, and benchmark result CSV/JSON datasets for Team 2's charts[cite: 5].

### TEAM 2: Frontend Arena UI, Analytics Visualizations & Documentation (2 Members)
**Team Mission:** Build the interactive Multi-Agent Arena web dashboard, render live debate/attack trajectories and empirical charts, perform end-to-end QA testing, and produce the final thesis/project documentation[cite: 6].

* **Member 3 — Frontend Arena & Real-Time Streaming Lead**
  * **Primary Focus:** Next.js 14 application architecture, live multi-agent UI, and user workflow[cite: 6].
  * **Responsibilities:**
    1. Set up the Next.js 14 + React + Tailwind CSS + `shadcn/ui` web application and navigation shell[cite: 6].
    2. Build the Problem Submission & Live Arena Dashboard, connecting to Team 1's **SSE** stream to display real-time phase progression and agent status indicators[cite: 6].
    3. Implement the Interactive Execution Pipeline Inspector allowing users to click each step ($\text{Architect} \rightarrow \text{Critic} \rightarrow \text{Red-Team} \rightarrow \text{Verification/Judge} \rightarrow \text{Re-Debate}$) and inspect structured JSON outputs, injected constraints, and round-by-round diffs[cite: 6].
    4. Build the Session History & Replay Viewer (leveraging Team 1's Redis/Neon PostgreSQL persistence so demos can be replayed smoothly without live API latency)[cite: 3, 6].
    5. Add smooth state transitions using Framer Motion and clear visual verdict banners (`SOLUTION APPROVED`, `RE-DEBATE REQUIRED`, `STATUS: NO RELIABLE SOLUTION FOUND`)[cite: 6].
  * **Key Deliverables:** Complete Next.js frontend application, live SSE debate stream UI, interactive pipeline & round-diff inspector, and demo replay mode UI[cite: 6].

* **Member 4 — Analytics Visualizations, Integration Testing & Thesis Documentation Lead**
  * **Primary Focus:** Data visualization, interactive math tools, QA testing, and academic thesis deliverables[cite: 6].
  * **Responsibilities:**
    1. Integrate Chart.js and Plotly WebGL visualizations fed by Team 2's UI and Member 2's real benchmark datasets: Architectural Radar Chart, CEDR vs. FRR Bar Chart, Accuracy vs. Token Cost Curve, Red-Team Vulnerability Doughnut Chart, and 3D Solution Space Trajectory[cite: 6].
    2. Build the interactive Survival Score Breakdown & What-If Simulator widget synced with the actual scoring weights[cite: 6].
    3. Conduct End-to-End Integration & Stress Testing (verifying cloud fallback API key switching, rate-limit queuing, cache hits, Neon persistence, and abstention edge cases on intentionally unsolvable prompts)[cite: 7].
    4. Maintain the Base Paper Literature Mapping Portal (12 papers across Multi-Agent Debate, Red-Teaming, PRMs, and Abstention) and author the final Project Report / Thesis Documentation, System Architecture Diagrams, and Viva Presentation Deck[cite: 7].
  * **Key Deliverables:** Live analytics & 3D Plotly dashboard components, E2E test report (proving rate-limit resilience), final academic thesis report, and presentation slides[cite: 7].

---

## 5. Cross-Team Integration Contract & 5-Phase Execution Roadmap

### Shared API & SSE Contract (Agreed in Week 1)
To ensure Team 2 is never blocked waiting for Team 1's backend, both teams agree on a mockable JSON contract on Day 1[cite: 7]:

* `POST /api/sessions` $\rightarrow$ Starts a new problem-solving run; returns `{ sessionId, status }`[cite: 7].
* `GET /api/sessions/:id/stream` (SSE) $\rightarrow$ Streams events: `{ round, phase, agent, outputJson, survivalScore, verdict, cached }`[cite: 7].
* `GET /api/sessions/:id` $\rightarrow$ Returns full debate transcript, verified attacks, and final outcome from Neon PostgreSQL[cite: 7].
* `GET /api/benchmarks` $\rightarrow$ Returns empirical metrics JSON for Chart.js and Plotly visualizations[cite: 7].

### Parallel 5-Phase Implementation Roadmap

| Phase | Timeline | Team 1 (Members 1 & 2) | Team 2 (Members 3 & 4) |
| :--- | :--- | :--- | :--- |
| **Phase 1: Foundation & Contracts** | Week 1 | **M1:** Set up Node/TS, Prisma + Neon Postgres, Redis/BullMQ, and cloud LLM config. **M2:** Draft & test 4-agent system prompts + JSON schemas. | **M3:** Scaffold Next.js 14 + Tailwind + `shadcn/ui` + mock SSE client. **M4:** Build static Chart.js/Plotly shells & finalize literature matrix. |
| **Phase 2: Core Adversarial Loop** | Week 2 | **M1:** Implement Unified Cloud LLM Gateway (1 primary + 1 fallback key) & Redis caching. **M2:** Wire Red-Team + Step-Wise Verification & Survival Score math. | **M3:** Build Problem Input & Live Pipeline Inspector UI. **M4:** Build interactive Survival Score Breakdown & Red-Team attack cards. |
| **Phase 3: Re-Debate & Integration** | Week 3 | **M1:** Connect SSE streaming & rate-limit backoff. **M2:** Implement Constraint Injection & Abstention gate. | **M3:** Connect Frontend to live Backend SSE & build Round-Diff viewer. **M4:** Run E2E tests (429 failover, cache hits, Neon writes, unsolvable inputs). |
| **Phase 4: Benchmarking & Tuning** | Week 4 | **M1:** Optimize token pruning & queue throughput. **M2:** Execute cloud benchmarks (MATH, GSM8K, MADBench) & export real metrics JSON. | **M3:** Build Session History & Zero-API-Call Demo Replay mode. **M4:** Bind real benchmark datasets to all charts & 3D Plotly trajectory. |
| **Phase 5: Polish & Final Delivery** | Week 5 | **M1 & M2:** Final bug fixes, freeze stable demo cache in Redis & Neon, prepare backend architecture walkthrough. | **M3:** UI polish & deployment. **M4:** Finalize thesis report, base-paper mapping, and viva presentation deck. |[cite: 7, 8]