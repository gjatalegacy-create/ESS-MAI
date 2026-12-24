# ESS-MAI POC014 — Scientific Evidence Separation (bounded PoC)

**Bledar Gjata · Gjata Legacy | 23 December 2026**

**Theory of ESS-MAI, already materialized in a bounded form in AIGovern-Cyber Local.** This public companion experiment isolates the epistemic distinction, not the commercial implementation. The parent architecture and its derivative keep a failure of a measurement distinct from evidence against a proposition and from a question awaiting evidence.

[POC014-1 — From Counterexample to Methodological Advancement](../poc-014-1-scientific-evidence-separation/) is the separately published challenger; the original experiment and results remain unchanged.

## Scientific question

Can a local research system preserve evidence about an unsuccessful measurement without converting that event into a scientific refutation, even when its text evaluator runs repeatedly?

Example: an instrument cannot determine whether a sample contains blue beads. This establishes a failed measurement, not the absence of blue beads. A later observation can support or contradict the proposition while the original failure remains in the record.

The bounded proposition is that evidence about an operation and evidence about the object of inquiry must be represented separately. A repeat of a text evaluation is not an additional scientific observation. Distinct observation identities in this synthetic model are declared by the fixture, not independently authenticated.

## Relation to the ESS-MAI architecture

- LIGHT coordinates the inquiry and reports its state.
- QUANTUM evaluates candidate evidence and identifies what kind of work actually occurred.
- SHADOW owns the actual evidence decision/persistence in the architecture.
- GCL bounds those roles. The fixture below does not implement these native role boundaries.
- An unresolved question remains HOLD rather than being converted into a contradiction. The fact of a failed measurement is retained separately.

The [Living Negative Knowledge PoC006](../executable-prior-art/poc-006-living-negative-knowledge-verified-reentry/) and [theory-to-materialization registry](../../docs/THEORY_TO_MATERIALIZATION.md) establish the parent research context. This companion focuses on evidence classification, not verified re-entry; it does not replace or close PoC006, PoC007 or subsequent experiments.

## Product lineage and evidence

The [public AIGovern-Cyber Local description](../../AIGovern-Cyber_Local/README.md) explicitly records three different outcomes: measurement failure, counterevidence and unresolved evidence. It also documents opposite-text Lab evaluations each recording one execution and zero independent experiments. The authorized source inspection found the corresponding private Rust regression tests and recorded a missing-evidence case in the product acceptance matrix. These are maintainer records and source-level observations, not a new independent execution of the private product. The private product itself has not been redistributed here.

This establishes a bounded implementation lineage from ESS-MAI's theory to AIGovern-Cyber; the standalone experiment is newly authored, not extracted product source. It does not disclose iZ internals, production interfaces, proprietary algorithms, hardware rules, credentials, or private artifacts.

## Reproduce

Run the dependency-free synthetic companion with a local JavaScript runtime:

```sh
node experiment.js
```

The experiment has fixed inputs and no network, external effects, or dependencies. [Recorded results](RESULTS.txt) come from executing the same JavaScript source in an isolated JavaScript evaluator on 23 December, not a native Rust or Node CLI execution.

| Case | Expected |
|---|---|
| Text only, or repeated text | HOLD; zero observations |
| Failed measurement, or an observation for an unrelated sample | HOLD; zero matching observations |
| Declared observation supporting the claim, with prior failure | Support in fixture; prior failure retained |
| Declared observation contradicting the claim, with prior failure | Counterevidence in fixture; prior failure retained |
| Repeated observation identity | Count once |
| Opposing observations or conflicting records for one identity | HOLD_CONFLICT |

A falsifier is a text-only run producing a scientific verdict, a failed measurement being counted as refutation, an unrelated observation being accepted, a duplicate identity multiplying observations, or a conflicting fixture receiving an unconditional verdict.

## Result and limits

Nine of nine assertions passed in the synthetic evaluator. This shows the declared toy classification behavior only. No empirical measurement, independent source authentication, native product run, hardware measurement, durable restart, actual scientific truth determination, patent novelty or production/security assurance is demonstrated here. The model assumes its fixture labels and identities are correct; distinct IDs do not prove independent experiments. Confirmation requires separately authorized evaluation of the native implementation and comparison with existing evidence/provenance methods. The public experiment is not a claim of universal correctness.

License: Apache-2.0 (see [repository license](../../LICENSE)).
