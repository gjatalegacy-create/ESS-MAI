# AIGovern-Cyber Local

> Public copy of the project README. The source repository, code and linked internal materials remain private; the links and checkout instructions below require authorized access.

**When an instrument fails, what has the investigation actually learned?** It has learned something about the measurement. Whether the hypothesis survives is a separate question. AIGovern-Cyber Local keeps both questions visible, records the reason for its decision and can ask for the observation that would let the investigation continue.

AIGovern-Cyber Local (`codex_zvn`) is a local Rust implementation derived from **ESS-MAI**. It brings a specific part of the parent system into a product that a technical team can run and inspect. Its subject is the passage from a user's claim to a decision that another person can trace back to evidence.

## What it carries forward from ESS-MAI

**Self-governance.** The user brings the question. The runtime governs how it can be investigated, which conditions must hold and which component may decide. A request can finish with a reasoned `HOLD` while the scientific question stays open for a later observation.

**AI as an entity with defined authority.** Authority belongs to named roles with explicit limits. Light coordinates the inquiry, Quantum proposes and measures, and Shadow decides which evidence it can accept and preserve. Even a persuasive sentence in the UI travels through those same roles.

**Living Negative Knowledge.** A failed measurement, evidence against a specific claim and an unresolved question have different consequences. The system preserves these distinctions so that a later reviewer can tell what failed, what was contradicted and what evidence could change the decision. [Shadow's evidence contract](https://github.com/gjatalegacy-create/AIGovern-Cyber_Local/blob/main/runtime/shadow-contracts/src/negative_asset.rs)

## Follow one request

`User → Light → Quantum → Shadow → Light → User`

| Where the request goes | What happens there |
| --- | --- |
| **Graph-based UI** | The user can ask in Albanian, follow up in context and open a receipt for a closer look. The UI conveys the user's input and presents the system's answer. |
| **Light** | Coordinates the request and returns the outcome with the explanation available to it. |
| **Quantum and Lab** | Propose and evaluate candidates. The Lab record identifies what ran and what kind of evidence it produced. |
| **Shadow** | Checks the candidate and its supporting record, issues the decision within its authority and preserves the record for later inspection. |

Consider a project that uses the phrase **“causal elimination.”** Reading that phrase establishes that the author used it. Establishing what *causal* means for this particular claim takes evidence tied to the citation and project revision. When that evidence is missing, Asht can ask for it and iZ can keep the question open. The Lab tests illustrate the distinction with two opposite statements about a sample. Each text evaluation records one execution and **zero independent experiments**. Rephrasing a claim cannot turn it into a second observation. [Lab provenance tests](https://github.com/gjatalegacy-create/AIGovern-Cyber_Local/blob/main/runtime/quantum/tests/phase2_lab_provenance.rs) · [Project evidence readback](https://github.com/gjatalegacy-create/AIGovern-Cyber_Local/blob/main/PROJECT_EVIDENCE_READBACK.json)

## What is specific to Local

The derivative pairs three independent native processes with an Albanian graph-dialogue interface that runs without an LLM. Its iZ implementation groups missing conditions, exact counterevidence and unresolved provenance to determine what to ask next. These categories can coexist. Discovering counterevidence does not erase the fact that a required measurement was missing. The source identifies this rule as a contribution of the derivative. [iZ implementation](https://github.com/gjatalegacy-create/AIGovern-Cyber_Local/blob/main/runtime/shadow-contracts/src/iz_frontier.rs) · [UI source and data](https://github.com/gjatalegacy-create/AIGovern-Cyber_Local/tree/main/runtime/ui_ess_mai/)

Two values illustrate how narrowly these rules are applied. **0.50** is the HCP-L3 threshold. **2492 ms** is the maximum age of a hardware sample in the recorded Windows ResourceOnly profile. One governs an evidence gate, the other the freshness of a measurement. [Recorded acceptance values](https://github.com/gjatalegacy-create/AIGovern-Cyber_Local/blob/main/PROJECT_EVIDENCE_READBACK.json) · [Hardware profile](https://github.com/gjatalegacy-create/AIGovern-Cyber_Local/blob/main/config/hardware-temporal-pilot.profile)

## Inspect and run

For an authorized checkout, use Git LFS to retrieve the full graph indexes and corpus. Then follow the original operations guide for the Windows UI, Linux terminal workflow, build prerequisites and package verification. The project includes recorded acceptance results and the tests that define their scope. [Operations and installation](https://github.com/gjatalegacy-create/AIGovern-Cyber_Local/blob/main/OPERATIONS.md) · [Acceptance matrix](https://github.com/gjatalegacy-create/AIGovern-Cyber_Local/blob/main/ACCEPTANCE_MATRIX.json) · [Product status](https://github.com/gjatalegacy-create/AIGovern-Cyber_Local/blob/main/PRODUCT_STATUS.json)

```shell
git lfs install
git clone https://github.com/gjatalegacy-create/AIGovern-Cyber_Local.git
cd AIGovern-Cyber_Local
git lfs pull
cd runtime
cargo build --workspace --locked
cargo test --workspace --locked
```

## Access and agreements

This repository is private. **Two routes for authorized access are planned to open soon.** Each will require prior written permission, a contract for the selected use and the corresponding documentation.

| Planned route | What the documentation will cover |
| --- | --- |
| **Testing and scientific evaluation** | The agreed technical investigation or scientific evaluation, the version and environment under test, the evidence to collect and how the findings may be shared. |
| **Commercial use** | The agreed deployment, permitted uses, delivery terms and any support included in the contract. |

Teams preparing a request can identify the route, describe the use case and name the people or organization responsible for the evaluation or deployment. Third-party software and linguistic resources retain their respective notices and terms.
