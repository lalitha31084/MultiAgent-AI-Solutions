# Shared Agent Context Protocol

This folder (`agent-context/`) is the single source of truth for all 4 developers and their AI coding agents collaborating on **MultiAgent-AI-Solutions**.

> **Precedence Rule:** If anything in `Readme.md` conflicts with `agent-context/` (such as Ollama/local LLM references or multi-branch workflows), **`agent-context/` takes precedence**.

---

## 1. Folder Structure

```text
agent-context/
├── PROTOCOL.md     # This file: mandatory read/write rules and constraints
├── STATE.md        # Live snapshot: current phase, completed, in-progress, and pending work
├── ARCHITECTURE.md # Implemented vs. planned system design, stack, APIs, and commands
├── DECISIONS.md    # Append-only log of architectural & process decisions (DEC-NNN)
└── handoffs/       # One small file per completed task: YYYY-MM-DD-<dev>-<topic>.md
```

---

## 2. Hard Project Constraints

1. **No Local LLMs (Cloud Models Only):**
   - Do **not** install, configure, write code for, or suggest Ollama or any local LLM runtime.
   - All LLM integrations must target cloud-based providers (e.g., Google Gemini API, Groq, OpenRouter), paired with Redis caching / deterministic mocks where needed to conserve API quota.
2. **Developer Branch Discipline:**
   - Work on your assigned developer branch (e.g., `mohan` for Mohan's database work) or `main` only as instructed by the team; always verify `git branch --show-current` before making changes.
   - Pull latest changes before starting work and before pushing.
3. **Secrets Hygiene:**
   - Never commit API keys, tokens, or `.env` files. Document required variables in `.env.example` and `ARCHITECTURE.md`.
4. **Honesty in Documentation:**
   - Clearly distinguish **implemented & verified** code/metrics from **planned** architecture or targets from `Readme.md`.

---

## 3. Mandatory Workflow for Every Agent

### A. Before Starting Any Task (Read Order)
1. Confirm you are on the `main` branch and synced with `origin/main` (if remote access is used).
2. Read `agent-context/PROTOCOL.md` (this file).
3. Read `agent-context/STATE.md` to check current project status, active in-progress items (avoid collisions), and pending priorities.
4. Read `agent-context/DECISIONS.md` so you do not reverse or violate locked decisions.
5. Read `agent-context/ARCHITECTURE.md` to understand existing modules, contracts, and commands.
6. Read the newest 3–5 files in `agent-context/handoffs/` (sorted by filename date) for recent context and follow-up notes.

### B. While Working
- If you start a multi-step task that others might collide with, optionally note it under **In Progress** in `STATE.md`.
- Keep changes scoped to `main` and follow the API/JSON contracts in `ARCHITECTURE.md`.

### C. Before Finishing Any Task (Update Checklist)
Every completed task **must** leave `agent-context/` up to date before concluding:
1. **Add a handoff file** in `agent-context/handoffs/` named:
   `YYYY-MM-DD-<dev>-<short-topic>.md`
   - Use lowercase letters, digits, and hyphens only (e.g., `2026-12-02-lalitha-llm-gateway.md`).
   - If the same developer completes multiple tasks on the same topic on the same day, append `-2`, `-3`, etc.
   - **Never edit or delete another developer's handoff file.**
2. **Update `agent-context/STATE.md`:**
   - Move finished tasks to **Completed Work** (with date & developer).
   - Remove finished items from **In Progress** and update **Pending Work** with any newly discovered tasks.
   - Update the `Last Updated` header.
3. **Update `agent-context/ARCHITECTURE.md`** (if applicable):
   - Update directory tree, implemented modules, endpoints/schemas, environment variables, or build/test/run commands whenever code structure or interfaces change.
4. **Append to `agent-context/DECISIONS.md`** (if applicable):
   - Add a new `DEC-NNN` entry at the bottom whenever an architectural, library, schema, or contract decision is made or revised. Never rewrite past decisions silently—add a superseding `DEC-NNN` if a decision changes.

---

## 4. Handoff File Template (`handoffs/YYYY-MM-DD-<dev>-<topic>.md`)

Keep each handoff file concise (around 15–40 lines):

```markdown
# <Short Task Title>

- **Date:** YYYY-MM-DD
- **Developer:** <Name>
- **Agent / Tool:** <e.g., Antigravity, Cursor, Claude Code, Copilot>
- **Branch:** main

## Summary of Changes
- Concise bullet points of what was implemented or changed.

## Files Created / Modified
- `path/to/file` — brief description

## Key Decisions
- Reference `DEC-NNN` if added, or `None`.

## Verification
- Exact commands run and observed outcome (tests, builds, lint, or "Documentation only / not run").

## Pending / Next Steps
- Follow-up tasks, blockers, or integration notes for other team members.
```

---

## 5. Merge-Conflict Prevention on `main`
- Separate files in `handoffs/` eliminate log-file conflicts across the 4 developers.
- Keep edits to `STATE.md` surgical (edit only relevant bullets).
- In `DECISIONS.md`, only append new entries at the end of the file.
