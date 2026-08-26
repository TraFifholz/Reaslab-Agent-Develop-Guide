# ACP protocol examples submission

Submit one JSON-RPC message per line. Files must be valid UTF-8 JSONL; do not include comments, Markdown fences, logs, prompts containing real user data, or secrets.

Required files:

1. `initialize.jsonl`: initialize request/response and optional llm-gateway compatibility authenticate;
2. `prompt-success.jsonl`: initialize → session/new → prompt → ordered updates → exactly one `end_turn` response;
3. `prompt-refusal.jsonl`: user-visible refusal plus `stopReason: refusal`;
4. `prompt-error.jsonl`: invalid params and internal failure, followed by a successful request proving the process remains usable;
5. `cancel.jsonl`: both request and notification forms, prompt `cancelled` closeout, child cleanup evidence in a sidecar assertion;
6. `load.jsonl`: create/use/restart-or-reconnect/load/continue, proving the declared context is restored;
7. `isolation.jsonl`: two sessions with interleaved requests and no state leakage;
8. `tool-events.jsonl`: required only when tool update capabilities are declared;
9. `provider-meta.jsonl`: use redacted placeholder credentials and prove logs/history/artifacts do not contain them.

Each JSONL file must have a YAML sidecar, for example `prompt-success.assert.yaml`:

```yaml
caseId: "ACP-PROMPT-001"
profileVersion: "reaslab-acp-profile-1@1.0"
agentVersion: "<immutable version>"
input: "prompt-success.jsonl"
assertions:
  jsonRpcFramesParse: true
  stdoutContainsNonProtocolText: false
  responseIdsMatchRequests: true
  promptTerminalCount: 1
  promptStopReason: "end_turn"
  updateOrder:
    - "agent_message_chunk"
  forbiddenJsonPaths:
    - "**.apiKey"
    - "**.authorization"
    - "**.token"
  stderrForbiddenPatterns:
    - "example-secret-placeholder"
```

Use properties, ranges, schema and invariants for non-deterministic Agent output. Do not require byte-for-byte model text unless determinism is part of the product contract.

Every submission must identify:

- ReasLab Developer Kit version and SHA-256;
- full Agent source revision;
- reference image digest;
- `acp-profile.yaml` SHA-256;
- exact command used to run the examples;
- expected owner when a behavior differs: external Agent, ReasLab registration/adapter, platform, Provider, network or external service.
