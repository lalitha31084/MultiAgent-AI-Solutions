# Multi-Agent Adversarial Problem-Solving System

An optimized multi-agent AI framework that improves the reliability of Large Language Model (LLM) generated solutions through collaborative reasoning, adversarial red-teaming, step-wise verification, and formal selective abstention.

---

## 1. Project Overview

The Multi-Agent Adversarial Problem-Solving System is designed to improve the accuracy, reliability, and robustness of AI-generated solutions.

Traditional LLM-based systems may generate solutions containing logical contradictions, hidden assumptions, security vulnerabilities, or incorrect reasoning. This project addresses these limitations through a structured multi-agent architecture in which independent AI agents generate, critique, attack, and verify candidate solutions.

The system uses four consolidated agents instead of the original eight-agent architecture, reducing unnecessary API calls while retaining the four foundational research pillars:

1. Multi-Agent Debate
2. LLM Red-Teaming
3. Step-Wise Process Verification (PRMs)
4. Formal Selective Abstention

The system can approve reliable solutions, trigger additional debate when necessary, or abstain when no sufficiently reliable solution is found.

## 2. Project Objectives

- Develop an optimized four-agent architecture for adversarial problem-solving.
- Preserve role separation between solution generation, criticism, adversarial falsification, and independent verification.
- Reduce API calls and token consumption.
- Implement a unified LLM gateway with primary and fallback providers.
- Support local development using Ollama.
- Implement Redis-based response caching and replay.
- Use BullMQ for rate limiting, job queues, and retry management.
- Implement deterministic Survival Score calculation.
- Support formal selective abstention for unreliable or unsolvable inputs.
- Benchmark the proposed architecture against Single LLM CoT and Standard Debate.
- Develop an interactive dashboard for real-time monitoring and analytics.

## 3. System Architecture

The system consists of four core AI agents coordinated by a Node.js and TypeScript orchestrator.

### Agent 1: Solution Architect Agent

**Merged original agents:** Problem Analyzer, Research Agent, Engineer Agent.

Responsibilities:
- Analyze the submitted problem.
- Decompose the problem into subproblems.
- Identify constraints and requirements.
- Retrieve relevant domain methodology.
- Generate a complete technical architecture proposal.
- Return structured JSON output.

Expected output:
`subproblems`, `constraints`, `methodology`, `architecture_proposal`.

### Agent 2: Feasibility & Critic Agent

**Merged original agents:** Analyst Agent, Critic Agent.

Responsibilities:
- Evaluate technical feasibility.
- Analyze cost and scalability.
- Identify logical contradictions.
- Challenge hidden assumptions.
- Generate counterarguments.
- Evaluate real-world trade-offs.

Expected output:
`risk_matrix`, `feasibility_score`, `logical_flaws`, `counterarguments`.

### Agent 3: Adversarial Red-Team Agent

**Original agent:** Red-Team Agent.

Responsibilities:
- Attack the leading candidate solution.
- Identify edge cases.
- Detect class imbalance and data leakage risks.
- Identify security vulnerabilities.
- Analyze scalability weaknesses.
- Generate targeted attack vectors.

Expected output:
`attack_vectors`, including category, description, severity, and impact.

### Agent 4: Verification & Judge Agent

**Merged original agents:** Judge Agent, Verification Agent.

Responsibilities:
- Independently evaluate candidate solutions.
- Score technical correctness, feasibility, and security.
- Perform step-wise verification of Red-Team attacks.
- Identify false-positive attacks.
- Determine which attacks are valid.
- Support the final decision process.

Expected output:
`criteria_scores`, `verified_attacks`, `step_reasoning`.

## 4. System Execution Workflow

The system follows a structured seven-phase execution pipeline.

1. Problem Decomposition
2. Solution Proposal Generation
3. Feasibility Analysis and Criticism
4. Adversarial Red-Teaming
5. Step-Wise Verification and Judging
6. Re-Debate or Early Exit
7. Final Approval or Formal Abstention

### Decision Process

After verification, the orchestrator calculates the Survival Score.

**Survival Score Formula:**

`S(y*) = (0.30 × TechnicalCorrectness) + (0.40 × FeasibilityScalability) + (0.30 × SecurityRobustness) - VerifiedAttackPenalty`

Decision rules:

- If Survival Score is at least 75 and there are zero valid critical attacks: **SOLUTION APPROVED**.
- If the solution does not pass and the current round is below the maximum of two re-debate rounds: **RE-DEBATE**.
- If the maximum rounds are exhausted without an acceptable solution: **STATUS: NO RELIABLE SOLUTION FOUND**.

Verified Red-Team attacks are injected as mandatory negative constraints into subsequent re-debate rounds.

The Survival Score and decision rules are implemented deterministically in TypeScript rather than using an additional LLM call.

## 5. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 14, React |
| Styling | Tailwind CSS, shadcn/ui |
| Animations | Framer Motion |
| Backend | Node.js, TypeScript |
| Agent Orchestration | Custom execution graph |
| LLM Providers | Google Gemini API, Groq, OpenRouter |
| Local LLM | Ollama |
| Queue Management | Redis, BullMQ |
| Database | PostgreSQL |
| ORM | Prisma |
| Analytics | Chart.js, Plotly WebGL |
| Benchmarking | Python |
| Communication | REST API, WebSocket / SSE |

## 6. API Quota Optimization Strategy

The project uses a six-layer quota protection architecture.

### 6.1 Unified LLM Gateway
- All agents communicate through a single TypeScript `LLMService`.
- Use one primary free-tier API key.
- Configure one fallback provider key.
- Automatically switch providers when the primary provider returns HTTP 429.
- Differentiate agents through system prompts, temperature settings, and JSON schemas.

### 6.2 Local Development Mode
- Use Ollama for local development.
- Support models such as `llama3.1:8b` and `qwen2.5:7b`.
- Configure `LLM_MODE=local` or `LLM_MODE=cloud`.
- Use cloud providers for final accuracy benchmarking and demonstrations.

### 6.3 Redis Response Caching
- Hash agent role, problem statement, constraints, and round number.
- Check Redis before making external API calls.
- Reuse cached responses for repeated development and testing.
- Support replay without unnecessary API consumption.

### 6.4 BullMQ Rate Limiting
- Control agent request rates.
- Queue requests instead of sending uncontrolled API bursts.
- Implement exponential backoff retries.
- Handle temporary rate-limit failures.

### 6.5 Deterministic Survival Score
- Calculate scores directly in TypeScript.
- Avoid additional LLM calls for score calculation.
- Implement early approval, re-debate, and abstention decisions.

### 6.6 Token Budgeting
- Pass structured JSON summaries between agents.
- Avoid passing complete raw conversation transcripts.
- Enforce token limits for individual agent responses.

## 7. Team Structure and Responsibilities

The project is divided into two teams with two members each.

### Team 1: Core AI Engine, Orchestrator & Benchmarking

**Team Mission:** Develop the backend execution engine, agent intelligence, API optimization, persistence, and research benchmarking.

#### Member 1: Orchestrator, Queue & API Optimization Lead

Responsibilities:
- Implement the unified LLM gateway.
- Support local Ollama and cloud API modes.
- Implement automatic fallback provider switching.
- Develop the Node.js and TypeScript orchestrator.
- Implement pipeline state transitions.
- Configure Redis and BullMQ.
- Implement rate limiting and exponential backoff.
- Develop hash-based response caching.
- Design PostgreSQL database schemas using Prisma.
- Implement REST endpoints and WebSocket/SSE streaming.

Deliverables:
- Backend API server.
- Unified LLM gateway.
- Redis caching and BullMQ workers.
- Prisma database schema.
- API and WebSocket contract documentation.

#### Member 2: Adversarial Prompting, Verification & Benchmarking Lead

Responsibilities:
- Develop system prompts for all four agents.
- Define structured JSON output schemas.
- Implement the Constraint Injection Engine.
- Develop context-pruning logic.
- Implement the Survival Score Calculator.
- Implement the formal abstention gate.
- Develop Python benchmarking scripts.
- Compare Single LLM CoT, Standard Debate, and the proposed four-agent system.
- Evaluate MATH, GSM8K, ProcessBench, and MADBench subsets.
- Calculate Critical Error Detection Rate (CEDR), False Rejection Rate (FRR), refusal precision, and accuracy-versus-token-cost metrics.

Deliverables:
- Agent prompt library.
- JSON validators.
- Survival Score module.
- Constraint Injection module.
- Python benchmarking harness.
- Benchmark result CSV/JSON datasets.

### Team 2: Frontend Arena, Analytics & Documentation

**Team Mission:** Develop the interactive web dashboard, real-time visualization, analytics, integration testing, and final academic documentation.

#### Member 3: Frontend Arena & Real-Time Streaming Lead

Responsibilities:
- Set up the Next.js 14 application.
- Develop the React frontend architecture.
- Configure Tailwind CSS and shadcn/ui.
- Build the Problem Submission interface.
- Develop the Live Arena Dashboard.
- Integrate WebSocket/SSE events from the backend.
- Display real-time agent status and phase progression.
- Build the Interactive Execution Pipeline Inspector.
- Display structured JSON outputs and injected constraints.
- Implement round-by-round comparison.
- Develop Session History and Replay Viewer.
- Add Framer Motion animations.
- Display solution verdict banners.

Deliverables:
- Complete Next.js frontend.
- Live debate streaming interface.
- Interactive pipeline inspector.
- Round-diff viewer.
- Session history and replay interface.

#### Member 4: Analytics, Integration Testing & Thesis Documentation Lead

Responsibilities:
- Integrate Chart.js and Plotly WebGL.
- Develop the Architectural Radar Chart.
- Develop CEDR versus FRR visualizations.
- Build Accuracy versus Token Cost curves.
- Create the Red-Team Vulnerability Doughnut Chart.
- Develop the 3D Solution Space Trajectory.
- Build the Survival Score Breakdown widget.
- Implement the What-If Simulator.
- Conduct end-to-end integration testing.
- Test API fallback and rate-limit handling.
- Validate cache hits and abstention edge cases.
- Maintain the literature mapping portal covering 12 base papers.
- Prepare the final project report, architecture diagrams, and viva presentation.

Deliverables:
- Analytics dashboard.
- Interactive scoring simulator.
- Integration and stress-test report.
- Literature mapping portal.
- Final academic report and presentation slides.

**Team member names:** Lalitha, Harshitha, Prasad, and Mohan.

The uploaded project plan defines four member roles but does not explicitly assign these names to the roles. Confirm the individual assignments with the team before treating them as final.

## 8. Cross-Team API Integration Contract

Both teams should agree on mockable API contracts during Week 1.

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/sessions` | POST | Start a new problem-solving session |
| `/api/sessions/:id` | GET | Retrieve session transcript and final outcome |
| `/api/benchmarks` | GET | Retrieve benchmarking metrics |
| `/ws/sessions/:id` | WebSocket | Stream real-time execution events |

### WebSocket Event Structure

Events should contain:

- `round`
- `phase`
- `agent`
- `outputJson`
- `survivalScore`
- `verdict`
- `cached`

The frontend should be developed against mock JSON events while the backend is being implemented.

## 9. Five-Week Implementation Roadmap

### Week 1: Foundation & Contracts
- Backend infrastructure and database setup.
- Redis/BullMQ configuration.
- Ollama local mode.
- Four-agent prompts and JSON schemas.
- Next.js frontend foundation.
- Mock WebSocket client.
- Static analytics components.
- Literature matrix preparation.

### Week 2: Core Adversarial Loop
- Unified LLM gateway.
- Primary and fallback API configuration.
- Redis response caching.
- Red-Team and verification implementation.
- Survival Score calculation.
- Problem input interface.
- Live pipeline inspector.
- Survival Score visualization.

### Week 3: Re-Debate & Integration
- WebSocket streaming.
- Rate-limit handling.
- Constraint Injection Engine.
- Formal abstention gate.
- Frontend-backend integration.
- Round-difference viewer.
- End-to-end integration tests.

### Week 4: Benchmarking & Tuning
- Token pruning and queue optimization.
- Python benchmark execution.
- Export benchmark metrics.
- Session history.
- Zero-API-call replay mode.
- Connect benchmark datasets to charts.
- Develop 3D Plotly trajectory.

### Week 5: Polish & Final Delivery
- Final bug fixes.
- Stable demo cache preparation.
- Backend architecture walkthrough.
- Frontend UI polishing and deployment.
- Final thesis documentation.
- Base-paper mapping.
- Viva presentation preparation.

## 10. Research Evaluation Metrics

The project evaluates the proposed system using:

- Critical Error Detection Rate (CEDR).
- False Rejection Rate (FRR).
- Refusal Precision on unsolvable inputs.
- Accuracy versus Token Cost.
- API call reduction.
- Rate-limit resilience.
- Cache hit performance.

Benchmark comparisons include:
1. Single LLM Chain-of-Thought.
2. Standard Multi-Agent Debate.
3. Proposed Optimized Four-Agent System.

Datasets include subsets of MATH, GSM8K, ProcessBench, and MADBench.

## 11. Expected Outcomes

- Reduced agent count from eight to four.
- Targeted reduction of 50–65% in API calls and token consumption, as projected in the architecture plan.
- More efficient API quota utilization.
- Reliable local development and cloud execution modes.
- Independent adversarial verification.
- Deterministic solution scoring.
- Formal abstention when reliable solutions cannot be established.
- Real-time visualization of agent execution.
- Research benchmarking and analytical evaluation.

These are project targets and expected outcomes, not experimentally established results.

## 12. Repository Structure

The following is a proposed organization for the implementation:

```text
MultiAgent-AI-Solutions/
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── dashboard/
│   ├── analytics/
│   └── public/
│
├── backend/
│   ├── src/
│   │   ├── agents/
│   │   ├── orchestrator/
│   │   ├── services/
│   │   ├── queues/
│   │   ├── cache/
│   │   ├── api/
│   │   └── websocket/
│   └── prisma/
│
├── benchmarking/
│   ├── datasets/
│   ├── scripts/
│   ├── results/
│   └── metrics/
│
├── documentation/
│   ├── architecture/
│   ├── research-papers/
│   ├── api-contracts/
│   └── project-report/
│
├── tests/
│   ├── integration/
│   ├── stress/
│   └── evaluation/
│
├── .gitignore
└── README.md
```

## 13. Git Branch Strategy

The repository uses a main integration branch and three working branches.

| Branch | Responsibility |
|---|---|
| `main` | Project integration and stable version |
| `backend` | Backend, orchestrator, queues, and API |
| `ai-agents` | Agent prompts, verification, scoring, and benchmarking |
| `frontend` | Frontend, dashboard, analytics, and UI integration |

All members should work on their assigned branch and submit Pull Requests to `main` after testing and review.

## 14. Development Guidelines

- Follow the agreed API and WebSocket contracts.
- Use structured JSON for communication between agents.
- Never expose API keys or secrets in GitHub.
- Keep credentials in environment variables.
- Use Redis caching to reduce unnecessary API calls.
- Write tests for agent outputs and decision logic.
- Document API changes before frontend integration.
- Use Pull Requests for code review and integration.
- Maintain clear commit messages.
- Keep benchmark results reproducible and distinguish measured results from projected targets.

## 15. Project Summary

The Multi-Agent Adversarial Problem-Solving System combines multi-agent reasoning, adversarial attacks, process verification, and selective abstention into an optimized architecture.

By consolidating eight original agents into four specialized agents and introducing API quota optimization, deterministic scoring, and real-time analytics, the project aims to develop a more efficient and reliable AI problem-solving framework.

**Project Focus:** Reliable AI Reasoning | Multi-Agent Debate | Adversarial Red-Teaming | Process Verification | Selective Abstention
