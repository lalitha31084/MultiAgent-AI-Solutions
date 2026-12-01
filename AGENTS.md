# AI Coding Agent Entry Point

Before analyzing code, planning, or making any edits in this repository, **you MUST read `agent-context/PROTOCOL.md`** and follow its startup and completion rules.

## Non-Negotiable Constraints
1. **Cloud LLMs Only:** Never configure, reference, or suggest local LLMs (e.g., Ollama). This project uses cloud-based models only (even where older planning docs in `Readme.md` mention Ollama).
2. **Assigned Branch Workflow:** Work only on your assigned developer branch (`mohan` for Mohan's database & backend work, etc.) or `main` as directed, and verify `git branch --show-current` before making edits.
3. **No Auth/Login Scope (Unless Explicitly Added):** Current Neon schema and setup are database-only for the 4-agent adversarial pipeline (`debate_sessions`, `debate_rounds`, `agent_outputs`, `verified_attacks`, `benchmark_runs`) — do not add auth/login/session-auth tables unless instructed.
4. **Stay Synced:** Read `agent-context/STATE.md`, `agent-context/DECISIONS.md`, `agent-context/ARCHITECTURE.md`, and recent files in `agent-context/handoffs/` before starting, and update `agent-context/` when finishing every task.
