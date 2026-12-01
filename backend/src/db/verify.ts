import assert from "node:assert/strict";
import {
  AgentRole,
  AttackSeverity,
  SessionStatus,
} from "@prisma/client";
import { checkDbHealth, db, disconnectDb } from "./client.js";

const EXPECTED_TABLES = [
  "debate_sessions",
  "debate_rounds",
  "agent_outputs",
  "verified_attacks",
  "benchmark_runs",
] as const;

async function verifySchemaMetadata(): Promise<void> {
  const tables = await db.$queryRaw<Array<{ table_name: string }>>`
    SELECT table_name::text AS table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
    ORDER BY table_name
  `;

  const tableNames = tables.map((t) => t.table_name);
  console.log("Tables in public schema:", tableNames);

  for (const expected of EXPECTED_TABLES) {
    assert(
      tableNames.includes(expected),
      `Missing expected table: ${expected}`
    );
  }

  const constraints = await db.$queryRaw<
    Array<{
      table_name: string;
      constraint_name: string;
      constraint_type: string;
    }>
  >`
    SELECT
      table_name::text AS table_name,
      constraint_name::text AS constraint_name,
      constraint_type::text AS constraint_type
    FROM information_schema.table_constraints
    WHERE table_schema = 'public'
      AND table_name IN ('debate_sessions', 'debate_rounds', 'agent_outputs', 'verified_attacks', 'benchmark_runs')
    ORDER BY table_name, constraint_type, constraint_name
  `;

  console.log("Table constraints:", JSON.stringify(constraints, null, 2));

  const indexes = await db.$queryRaw<
    Array<{ tablename: string; indexname: string }>
  >`
    SELECT tablename::text AS tablename, indexname::text AS indexname
    FROM pg_indexes
    WHERE schemaname = 'public'
      AND tablename IN ('debate_sessions', 'debate_rounds', 'agent_outputs', 'verified_attacks', 'benchmark_runs')
    ORDER BY tablename, indexname
  `;

  console.log("Indexes:", JSON.stringify(indexes, null, 2));
}

async function verifyWriteReadDelete(): Promise<void> {
  // 1. WRITE across all 5 tables
  const session = await db.debateSession.create({
    data: {
      problemStatement:
        "Verification test: design a fault-tolerant cloud-only rate-limited LLM router.",
      status: SessionStatus.RUNNING,
      totalRounds: 1,
    },
  });

  const round = await db.debateRound.create({
    data: {
      sessionId: session.id,
      roundNumber: 1,
      injectedConstraints: ["Avoid single point of failure in Redis cache"],
      survivalScore: 84.5,
      verdict: "SOLUTION APPROVED",
    },
  });

  const redTeamOutput = await db.agentOutput.create({
    data: {
      roundId: round.id,
      agentRole: AgentRole.RED_TEAM,
      modelProvider: "google-gemini",
      modelName: "gemini-2.5-flash",
      outputJson: {
        attack_vectors: [
          {
            category: "rate-limit",
            description: "Burst 429 cascade when fallback provider is slow",
            severity: "HIGH",
            impact: "Request queue saturation",
          },
        ],
      },
      tokensUsed: 320,
      cached: false,
    },
  });

  const attack = await db.verifiedAttack.create({
    data: {
      roundId: round.id,
      agentOutputId: redTeamOutput.id,
      attackCode: "ATK-RATE-001",
      category: "rate-limit",
      severity: AttackSeverity.HIGH,
      description: "Burst 429 cascade when fallback provider is slow",
      isValid: true,
      stepReasoning:
        "Step 1: Verified BullMQ backoff config handles 429 failover cleanly.",
      penaltyApplied: 5.0,
    },
  });

  const benchmark = await db.benchmarkRun.create({
    data: {
      datasetName: "GSM8K-subset-verify",
      methodName: "4-agent-cloud-only",
      cedr: 0.92,
      frr: 0.04,
      refusalPrecision: 0.95,
      accuracy: 0.91,
      avgTokens: 1850,
      metadata: { verificationRun: true, llmMode: "cloud" },
    },
  });

  console.log("WRITE succeeded:", {
    sessionId: session.id,
    roundId: round.id,
    agentOutputId: redTeamOutput.id,
    verifiedAttackId: attack.id,
    benchmarkRunId: benchmark.id,
  });

  // 2. READ with relational joins + JSONB verification
  const fetchedSession = await db.debateSession.findUniqueOrThrow({
    where: { id: session.id },
    include: {
      rounds: {
        include: {
          agentOutputs: true,
          verifiedAttacks: true,
        },
      },
    },
  });

  const fetchedBenchmark = await db.benchmarkRun.findUniqueOrThrow({
    where: { id: benchmark.id },
  });

  assert.equal(fetchedSession.rounds.length, 1);
  assert.equal(fetchedSession.rounds[0].agentOutputs.length, 1);
  assert.equal(fetchedSession.rounds[0].verifiedAttacks.length, 1);
  assert.equal(
    fetchedSession.rounds[0].verifiedAttacks[0].attackCode,
    "ATK-RATE-001"
  );
  assert.equal(fetchedBenchmark.datasetName, "GSM8K-subset-verify");

  console.log("READ succeeded:", {
    sessionStatus: fetchedSession.status,
    roundNumber: fetchedSession.rounds[0].roundNumber,
    agentRole: fetchedSession.rounds[0].agentOutputs[0].agentRole,
    attackCode: fetchedSession.rounds[0].verifiedAttacks[0].attackCode,
    benchmarkMethod: fetchedBenchmark.methodName,
  });

  // 3. DELETE (verifying cascade delete from debate_sessions -> rounds/outputs/attacks)
  await db.debateSession.delete({ where: { id: session.id } });
  await db.benchmarkRun.delete({ where: { id: benchmark.id } });

  const remainingRound = await db.debateRound.findUnique({
    where: { id: round.id },
  });
  const remainingOutput = await db.agentOutput.findUnique({
    where: { id: redTeamOutput.id },
  });
  const remainingAttack = await db.verifiedAttack.findUnique({
    where: { id: attack.id },
  });
  const remainingBenchmark = await db.benchmarkRun.findUnique({
    where: { id: benchmark.id },
  });

  assert.equal(remainingRound, null, "Expected cascade delete of debate_rounds");
  assert.equal(
    remainingOutput,
    null,
    "Expected cascade delete of agent_outputs"
  );
  assert.equal(
    remainingAttack,
    null,
    "Expected cascade delete of verified_attacks"
  );
  assert.equal(remainingBenchmark, null, "Expected delete of benchmark_runs");

  console.log("DELETE & cascade verification succeeded: all test rows removed.");
}

async function main(): Promise<void> {
  const healthy = await checkDbHealth();
  assert.equal(healthy, true, "Database health check failed");
  console.log("Neon Postgres health check: OK");

  await verifySchemaMetadata();
  await verifyWriteReadDelete();
  console.log("All Neon database checks PASSED.");
}

main()
  .catch((error) => {
    console.error("Neon database verification FAILED:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDb();
  });
