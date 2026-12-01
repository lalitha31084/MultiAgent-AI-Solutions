-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "SessionStatus" AS ENUM ('RUNNING', 'APPROVED', 'RE_DEBATE', 'ABSTENTION', 'FAILED');

-- CreateEnum
CREATE TYPE "AgentRole" AS ENUM ('ARCHITECT', 'CRITIC', 'RED_TEAM', 'VERIFIER');

-- CreateEnum
CREATE TYPE "AttackSeverity" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- CreateTable
CREATE TABLE "debate_sessions" (
    "id" UUID NOT NULL,
    "problem_statement" TEXT NOT NULL,
    "status" "SessionStatus" NOT NULL DEFAULT 'RUNNING',
    "final_verdict" TEXT,
    "final_survival_score" DOUBLE PRECISION,
    "total_rounds" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "debate_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "debate_rounds" (
    "id" UUID NOT NULL,
    "session_id" UUID NOT NULL,
    "round_number" INTEGER NOT NULL,
    "injected_constraints" JSONB NOT NULL DEFAULT '[]',
    "survival_score" DOUBLE PRECISION,
    "verdict" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "debate_rounds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "agent_outputs" (
    "id" UUID NOT NULL,
    "round_id" UUID NOT NULL,
    "agent_role" "AgentRole" NOT NULL,
    "model_provider" TEXT NOT NULL,
    "model_name" TEXT NOT NULL,
    "output_json" JSONB NOT NULL,
    "tokens_used" INTEGER NOT NULL DEFAULT 0,
    "cached" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "agent_outputs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verified_attacks" (
    "id" UUID NOT NULL,
    "round_id" UUID NOT NULL,
    "agent_output_id" UUID NOT NULL,
    "attack_code" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "severity" "AttackSeverity" NOT NULL,
    "description" TEXT NOT NULL,
    "is_valid" BOOLEAN NOT NULL DEFAULT false,
    "step_reasoning" TEXT NOT NULL,
    "penalty_applied" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "verified_attacks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "benchmark_runs" (
    "id" UUID NOT NULL,
    "dataset_name" TEXT NOT NULL,
    "method_name" TEXT NOT NULL,
    "cedr" DOUBLE PRECISION NOT NULL,
    "frr" DOUBLE PRECISION NOT NULL,
    "refusal_precision" DOUBLE PRECISION NOT NULL,
    "accuracy" DOUBLE PRECISION NOT NULL,
    "avg_tokens" INTEGER NOT NULL,
    "metadata" JSONB,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "benchmark_runs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "debate_sessions_status_created_at_idx" ON "debate_sessions"("status", "created_at" DESC);

-- CreateIndex
CREATE INDEX "debate_rounds_session_id_idx" ON "debate_rounds"("session_id");

-- CreateIndex
CREATE UNIQUE INDEX "debate_rounds_session_id_round_number_key" ON "debate_rounds"("session_id", "round_number");

-- CreateIndex
CREATE INDEX "agent_outputs_round_id_idx" ON "agent_outputs"("round_id");

-- CreateIndex
CREATE UNIQUE INDEX "agent_outputs_round_id_agent_role_key" ON "agent_outputs"("round_id", "agent_role");

-- CreateIndex
CREATE INDEX "verified_attacks_round_id_is_valid_idx" ON "verified_attacks"("round_id", "is_valid");

-- CreateIndex
CREATE INDEX "verified_attacks_agent_output_id_idx" ON "verified_attacks"("agent_output_id");

-- CreateIndex
CREATE INDEX "verified_attacks_severity_idx" ON "verified_attacks"("severity");

-- CreateIndex
CREATE INDEX "benchmark_runs_dataset_name_method_name_idx" ON "benchmark_runs"("dataset_name", "method_name");

-- CreateIndex
CREATE INDEX "benchmark_runs_created_at_idx" ON "benchmark_runs"("created_at" DESC);

-- AddForeignKey
ALTER TABLE "debate_rounds" ADD CONSTRAINT "debate_rounds_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "debate_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agent_outputs" ADD CONSTRAINT "agent_outputs_round_id_fkey" FOREIGN KEY ("round_id") REFERENCES "debate_rounds"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "verified_attacks" ADD CONSTRAINT "verified_attacks_round_id_fkey" FOREIGN KEY ("round_id") REFERENCES "debate_rounds"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "verified_attacks" ADD CONSTRAINT "verified_attacks_agent_output_id_fkey" FOREIGN KEY ("agent_output_id") REFERENCES "agent_outputs"("id") ON DELETE CASCADE ON UPDATE CASCADE;
