# 16 — RAG, CAD, Data and MCP execution, 2026-12-07

Task 11. Evidence scope: one newly executed **pure local CAD Craft client test**, plus already reported Xberg `/chunk` HTTP 404 in [report 14](14_XBERG_EXTRACTION_RESULTS_2026-12-04.md). This is not a CAD Craft service/MCP, RAG, database, dataset, or Bionic end-to-end pass.

## CAD Craft client loader: actual execution

Read-only preinspection of `crates/dagger-pipeline/cad-craft-mcp-app/tests/loader.test.cjs` established Node built-in test runner, VM mock of window/parent/WASM and source read `src/loader.js`; no network, application service, database, drawing persistence or real WASM loading. Working tree not edited. Command from `D:\Projects\bionic-personal-expert-ai\crates\dagger-pipeline\cad-craft-mcp-app`:

```powershell
node --experimental-vm-modules --test tests/loader.test.cjs
```

Actual output: **tests 1, pass 1, fail 0, skipped 0, exit 0**, Node runner duration 80.5823 ms; test body 3.1591 ms. Experimental VM Modules warning emitted. The single test asserts a snapshot buffered until WASM initialization, source-window filtering (foreign ready/notification ignored), decoded synthetic `drawing-bytes`, revision 2 status and two error displays (`Export failed`, `Drawing expired`). PASS for this isolated client contract. Neither 9 runtime MCP tools nor a real CAD drawing/session, WASM runtime or authorization was exercised. This test must not be repeated unchanged.

## Runtime boundaries

The direct WSL command `wsl.exe --exec /bin/true` returned exit 1, `Wsl/E_ACCESSDENIED` in agent session. Operator WSL access is historically confirmed; previous read-only infrastructure preflight is not rerun here. No actual authorized MCP `tools/list` response, 9 deployed schemas, tool call, RAG ranking/index, database query or dataset analysis result has been supplied. All remain **NOT TESTED/BLOCKED** at runtime. Previous 138 ConstructDrawingAI selected cases are independent and were not rerun. Office/OCR not rerun.

CAD application writes (session, rectangle, render snapshot if persisted), RAG indexing, synthetic dataset objects, and local inference await verification of an already existing isolated test area, authenticated application interface and one owner consent for their exact bounded scope. No tenant/account/DB creation, role change, production write, deletion, external network call, install or model modification authorized by this report. `T17` remains gated.

See [report 14](14_XBERG_EXTRACTION_RESULTS_2026-12-04.md): approved nonpersistent synthetic `POST /chunk` returned HTTP 404, no chunks; this does not establish a global absence of chunking. Direct `/extract` findings remain separate.


### BIONIC-11A — local agent runtime inventory, 2026-12-11
Operator report independently retrieved: https://github.com/Dach1980/dch-lm-agent/blob/7150daae398dae12ccf56b7183a04ef8e0148edf/docs/audit/reports/BIONIC-11A-922c38ef-2c22-4d17-afb1-2a2a0f05e841.md . DCH LM Agent 2.3.3 native mode executed one Bash inventory; Ubuntu 26.04.1, git/docker/kubectl/curl/python3 present. Local HEAD/status counts: Bionic 46b01dd7/1, PEA d2cc831/45, PEA Web 308a9f1/0. k3d pods exit0, 10/11 ready, cron Pending; services exit0, 15; CAD8080/RAG7703/Postgres5432/gateway8080 present; Xberg not discovered. Inventory PASS per operator report, not independently inspected terminal. No state changes reported. CAD tools/list/schema/call, T12–T14 still NT; E1-B isolated consent pending. Do not repeat inventory or WASM test; next authorized application-interface discovery, no bypass or writes.
