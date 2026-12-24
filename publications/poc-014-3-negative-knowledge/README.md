# POC014-3 · When should a counterexample change the next decision?

**ESS-MAI · Bledar Gjata · Gjata Legacy · 24 December 2026**  
A local, executable Negative Knowledge experiment following [POC014-2](../poc-014-2-historical-state/README.md).

## Two questions must survive the same experiment

An instrument failed to determine whether a sample contains blue beads. Then a proposed rule counted the failure as an observation against the claim. What did we learn?

| Question | Witness | Result |
| --- | --- | --- |
| Does the sample contain blue beads? | The sensor was unavailable. No observation exists. | `HOLD_MISSING_OBSERVATION` |
| Did an attempt fail? | The retained record identifies the failed attempt. | One failed measurement |
| Does the proposed rule preserve the evidence contract? | The rule predicts one contradicting observation. Two calculations of the reference report both give zero. | **K− for that method on this input** |
| What would move the inquiry forward? | A new observation with a declared origin, under the same conditions, can be submitted. | Reopen the question with the earlier attempt still visible |

A later observation can contradict the bead claim while the method that reports it correctly earns K+ for this fixture. Conversely, a method may earn K− while the bead claim has support. This is why the model keeps **the status of the claim**, **the quality of a method on a test**, and **the readiness of the stored history** in separate fields.

## The continuation witness becomes active knowledge

Start with the hypothesis that two aggregate reports can simply be added. Use the same scope, the same split and the same continuation A+. Only the earlier identity changes.

| Stage | Candidate and evidence | Outcome and consequence |
| --- | --- | --- |
| 1 | Add the reports for B+ and A+ | Two predicted and two observed. K+ on that test |
| 2 | Add the reports for A+ and A+ | Two predicted and one observed. K− identifies the wrong fields, `supporting` and `distinctObservations` |
| 3 | Present stage 2 again with its verified history | `BLOCK` with score 0. The original evidence ID is returned. No new observation or knowledge record is created |
| 4 | Keep A+, A+ and replace addition with a set of declared origins | K+ on the corrected test. Its entry links to the precise question raised by stage 2 |
| 5 | Present stage 2 after the correction | The old counterexample still blocks that exact replay |

The two initial observations were chosen because [the earlier challenge](../poc-014-1-scientific-evidence-separation/HISTORICAL_STATE_CHALLENGE.md) gives equal prior reports. The pair rules out **any** universal exact updater that sees only the report and the next item. The executable gate takes a narrower action. It suppresses only an exact repetition of the failed test and candidate. The [recorded trace](TRACE.json) contains the two journals `continuation` and `measurement`. Each includes its receipt. The replay event is shown separately because it makes no new entry.

## How ESS-MAI informs the experiment

The [public source map](SOURCES.md) identifies the methodology, the detached PoC006 guard and the separate Rust workspace paths. The following roles are simulated within one Node process.

1. **LIGHT binds the question.** Project, domain, claim, claim revision and conditions form an exact scope. A test has a prefix, a suffix and a candidate name and revision. A malformed envelope or an unbound follow-up is refused before a new entry is admitted.
2. **QUANTUM proposes a testable route.** The alternatives are adding summaries, counting reporting labels, promoting failures, promoting text and counting sets of origins. These are declared research controls. The candidate supplies a prediction. It cannot supply a verdict to the journal.
3. **SHADOW checks the full prediction.** One calculation uses POC014-1 over the full normalized history. Another checkpoints POC014-2 at the split, restores and appends the suffix. The by-origin candidate independently computes sets from normalized rows. All share one scope and normalization policy. The two comparison bits are consistency checks on shared data. They do not represent independent experiments.
4. **The decision obeys a bounded rule inspired by GCL.** A complete, eligible match `(1,1)` yields K+ on the test. A reproducible mismatch `(0,0)` with a witness and named differing fields yields K− on the test. A missing proof, mixed bits, inconsistent reports or a wrong decision role cannot create either. The role label is a test condition inside this program. It confers no real process isolation.
5. **The journal preserves the distinction.** The task contains the assumptions, the evidence and the candidate. Its finding includes the hypothesis, checkpoint, reference report, decision, reason, proof when eligible and the next question. Sequence, parent ID, test key and optional link to the prior question make the inquiry inspectable. HOLD entries retain gaps for review and have no authority to block a route as K−.
6. **Verified re-entry changes the next cycle.** A failed route asks which evidence or method should replace its failed basis. A follow-up must retain the complete earlier sequence as a prefix and the same context. It references the earlier evidence ID. A new question link records continuity. Human scientific review must still determine whether the new work resolves the question.

## What earns a decision

The comparison of all nine fields follows normalization by **declared origin**. Label A and “copy of A” can refer to one origin. Conflicting signs remain visible. A label assigned to two different origins, or a missing origin on an otherwise valid observation, causes a provenance gap. An out-of-scope item is excluded before its malformed contents can affect the inquiry.

| Evidence condition | Method decision |
| --- | --- |
| Invalid in-scope record, inconsistent origin, conflicting evidence or checker disagreement | HOLD |
| No observation and no demonstrated type violation | HOLD |
| A rule explicitly invents observations from existing failures or text | K− for that rule if the two references agree and the discrepancy is witnessed |
| Eligible observation and all nine fields match | K+ for that test |
| Eligible observation and both references establish a difference | K− for that test |

An empty search, absence of a candidate or an unexecuted test yields no negative evidence. A missing candidate in the task envelope is refused. A text or failure promotion control supplies a **positive witness to a counting error** even while the underlying claim is unresolved. The relabeling control assigns a second label and origin to a synthetic copy and observes a count of two. Physical independence remains unverified.

## Re-entry and its limits

`cycle({journal, pin, task, followUp})` checks history before considering the next task. The receipt contains a schema, entry count and SHA-256 of the recursively key-sorted JSON values. An existing history must match a separately retained receipt. Every entry is rebuilt from its inputs, including parent, linked question, checkpoint, proposed report and verdict.

| Input to the gate | Effect |
| --- | --- |
| Explicit `FIRST` marker with null history | Start a new inquiry |
| Required history absent | `DEGRADED`, inactive, score null |
| Invalid, unreadable, stale, downgraded or inconsistent journal or receipt | `NOT_READY`, inactive, score null |
| Unbound task, changed context supplied as a linked follow-up, or attempted duplicate link | `REFUSED`, inactive, score null |
| Verified identical K− task | `READY`, exact repeat blocked with score 0 |
| Verified repeated K+ or HOLD task | Reuse the earlier result without increasing its weight or count |
| Changed context, evidence, split, metadata, method or revision submitted as a new task | Evaluate anew. A revision label by itself does not fix an algorithm |

Unlike PoC006's stem-similarity gate, this experiment uses exact equality of the complete canonical task under a fixed contract. It may retest equivalent tasks with different labels. This deliberate restriction avoids projecting a negative onto untested conditions. The runtime replays prior proofs to check consistency, so blocking duplicates saves a **new admission**, with no claim about total runtime.

The caller must keep the latest receipt and decide whether a first run is legitimate. Losing both the journal and this external obligation, or rolling both back together, defeats freshness. The hashes check consistency with a retained value. There is no signer, trusted clock, automatic storage service, native vault, crash-safe transaction, concurrent-writer protocol or independently authenticated origin. The journal stores full evidence for audit. It is deliberately larger than the minimal classification state in POC014-2.

## Falsification and results

| Check | Observed |
| --- | --- |
| Python set-based eligibility specification across 16 input types, lengths 0 through 3 | 4,369 histories, 17,185 splits, five methods, 85,925 matching decisions |
| Distribution within that finite design | 12,358 K+, 2,939 K− and 70,628 HOLD |
| Explicit unresolved inputs and separate proof or authority checks | 14 HOLD controls and 13 refused adjudications |
| Edited journal entries with original receipt, then with recalculated entry and journal digests | 11 inconsistent histories rejected in both runs |
| Journal reloaded in a fresh process | Five inactive cases, one exact block, one corrected route eligible |
| Deliberate faults in temporary copies | 12 of 12 selected changes detected by assertions |

The Python comparison checks decision kinds. The Node suite checks the trace, gate, receipts, field differences and recovery separately. These are counts of generated cases. They do not estimate scientific prevalence, reliability in production or the number of independent observations. The experiment does not run native ESS-MAI or AIGovern-Cyber and does not close the native proof or persistence questions of PoC006.

## Reproduce and challenge

```sh
node experiment.js
python -B independent_check.py
node experiment.js --trace
```

Use `python -B publications/poc-014-verification/verify.py` at the repository root to compare the complete recorded outputs and trace. See [review.js](review.js), [journal.js](journal.js), [results](RESULTS.txt), [selected faults](../poc-014-verification/mutations.py) and [SHA-256](SHA256SUMS).

**The next falsifiable question** is whether a copied physical observation whose label and declared origin were both changed can be caught with verifiable provenance, without merging two genuinely independent observations. The present model counts the two declarations separately. A future test needs known physical lineage and a controlled independent pair.

[Apache-2.0](../../LICENSE)
