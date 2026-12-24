# POC014-2 · What must survive a failed hypothesis?

**ESS-MAI · Bledar Gjata · Gjata Legacy · 24 December 2026**  
Final answer to the [historical-state challenge](../poc-014-1-scientific-evidence-separation/HISTORICAL_STATE_CHALLENGE.md) under the POC014-1 classification contract.

## The answer in one example

A report says that one observation supports the claim “Sample A contains blue beads.” The next record reports support from observation A. Should the count increase?

| Earlier history | Report before | Same new record | Distinct after | Why |
| --- | --- | --- | ---: | --- |
| A supports | One supporting observation | A supports | 1 | A is already present |
| B supports | One supporting observation | A supports | 2 | A is new |

All nine fields initially agree. The final statuses also agree. A test that only checked the status would miss the error. Replace the continuation with a contradiction from A and both statuses become `HOLD_CONFLICT`. In the first history, one identity now has two incompatible records. In the second, two different identities disagree. These lead to different investigative questions.

For one fixed scope and append-only inputs, preserve **the set of outcomes seen per valid identity and four process counts**. Each identity can be unseen, support only, contradiction only or both. Keep text evaluations, failed measurements, invalid records and excluded records separately. The checkpoint binds its scope and schema. Every field can then be reconstructed. The [proof](PROOF.md) shows that any state losing one of these distinctions fails on some continuation, possibly the empty continuation. This establishes minimal information up to lossless recoding. The size of a JSON file depends on the encoding.

## How a negative result changed the work

1. **Preserve the successful result.** [POC014](../poc-scientific-evidence-separation/README.md) separated statements about the instrument from observations about the beads. Its nine original cases still reproduce. A sensor that could not measure anything supplies a fact about an attempt. The question about the beads remains open.
2. **Write down the stronger claim being challenged.** [POC014-1](../poc-014-1-scientific-evidence-separation/README.md) tested absent and empty IDs, unknown outcomes, unknown categories, conflated revisions and invalid outcomes mixed with support. Five probes widened the input domain. The revision probe exposed a limit of the older representation. Four out of seven selected changes to the old program survived its tests. That finding concerned the tests themselves.
3. **Keep the negative witness small.** The stronger hypothesis here says that a nine-field summary always suffices for a later exact classification. The two one-item histories above refute it. The full-history classifier still works. The failed hypothesis tells us exactly which information had been discarded.
4. **Change the representation and replay the witness.** [The implementation](method.js) binds an exact scope, retains identity and both possible signs, and tracks the four counts. The same A continuation now produces 1 and 2. A conflicting identity remains in the state even though it contributes zero distinct observations.
5. **Try to break the replacement.** Remove signs, conflicted identities or one counter. Compare all fields. Recompute from scratch in a separate Python specification. Split a history at every possible point. Restore a file in a fresh Node process. Introduce deliberate faults in disposable copies and require assertion failures.
6. **Keep the next boundary visible.** Two labels can describe one underlying observation. A perfect continuation over declared IDs cannot establish physical independence. [POC014-3](../poc-014-3-negative-knowledge/README.md) adds a declared origin and tests how a verified counterexample can guide the next inquiry.

## Exact contract

`create(scope)` starts empty. `append(state, records)` mutates the state and returns it. `snapshot(state)` returns a JSON value. `restore(scope, value)` rejects an unexpected scope, schema, unsafe count, malformed row, repeated ID or noncanonical order. `report(state)` reconstructs all nine fields. Use states produced by this module. The caller must preserve the checkpoint faithfully.

- Target scopes must be nonblank and are compared literally. A record with a missing or blank scope is invalid. A valid foreign scope increments exclusions before its kind or ID is considered.
- Each admitted observation ID must be nonempty and already trimmed. Case and Unicode sequences are preserved. Support sets bit 1 and contradiction sets bit 2. Bitwise union is idempotent for observations.
- A repeated text, failure, invalid record or exclusion increments its counter again. **Replaying an arbitrary batch is unsafe** unless the caller knows it has not yet been consumed.
- Invalid input takes precedence over conflict, then counterevidence, support and missing observation. The counts remain visible even under HOLD. Appending evidence may fill a gap. Invalid or conflicting prior records remain present under this contract.

## What was measured

| Falsification attempt | Observed |
| --- | --- |
| Full-field Python comparison over 10 input types and lengths 0 through 4 | 11,111 histories and 54,321 split positions matched, including both endpoints |
| All 256 assignments over four IDs, once clean and once with an invalid record | 65,280 within-group pairs. 62,820 differed immediately. One chosen observation distinguished each of the remaining 2,460 |
| All eight one-observation probes per assignment per group | 4,096 transitions matched POC014-1 |
| Lossy representations | 8 refuted with concrete examples |
| Checkpoint boundaries | 23 bad checkpoints rejected. Overflow left the prior state unchanged |
| File transferred to a new Node process | 6 of 6 matched full replay |
| Deliberate implementation changes | 8 of 8 selected faults detected by the Node suite |

[Results](RESULTS.txt) · [Proof](PROOF.md) · [Selected mutations](../poc-014-verification/mutations.py) · [SHA-256](SHA256SUMS)

## Reproduce

Run from this directory with Node.js and Python 3 using only standard libraries.

```sh
node experiment.js
python -B independent_check.py
```

Run `python -B publications/poc-014-verification/verify.py` at the repository root for the entire sequence, including the original outputs and mutation controls. The finite checks corroborate the mathematical argument. They do not establish crash recovery, identity authentication, provenance, independent experiments, scientific truth or native product behavior. The stopping point is exact continuation of this specific report. A richer question can require a richer state.

[Apache-2.0](../../LICENSE)
