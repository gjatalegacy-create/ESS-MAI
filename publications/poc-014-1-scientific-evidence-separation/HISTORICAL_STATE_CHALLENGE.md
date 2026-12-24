# POC014-1 — Challenge: sufficiency of historical evidence state

**ESS-MAI | Bledar Gjata · Gjata Legacy | 24 December 2026**

## Verified limitation, not a newly detected implementation error

The published classification function `examineV1(scope, records)` correctly counts distinct declared observation identities when given the complete record history in the following synthetic case. Its aggregate output is not, however, sufficient to reconstruct that history for a later classification cycle.

Let (F(H)) denote the full returned classification for a fixed scope, with history (H). Consider two histories in the same scope, each containing one supporting observation:

| History | Declared observation identity | Initial distinct observations | Initial status |
| --- | --- | ---: | --- |
| H1 | A | 1 | SUPPORT_IN_FIXTURE |
| H2 | B | 1 | SUPPORT_IN_FIXTURE |

Every returned field is identical before the continuation. Append the **same** supporting observation E with identity A to each history.

| History after E | Distinct observations | Supporting observations | Status |
| --- | ---: | ---: | --- |
| H1 + E | 1 | 1 | SUPPORT_IN_FIXTURE |
| H2 + E | 2 | 2 | SUPPORT_IN_FIXTURE |

All other numeric fields remain zero. The first history already contains A; the second does not. The status alone cannot reveal the difference.

Formally:

```text
F(H1) = F(H2)
F(H1 + E) != F(H2 + E)
```

Therefore the current aggregate is not a sufficient state for all future exact identity-based evidence classifications. If a continuation depended solely on that aggregate and the new observation, the same inputs would have to produce the same output in both histories, contradicting the observed result.

## Research consequence

What is the minimum historical information a system must retain so that a new evidence item can be classified without losing prior distinctions? A future experiment should examine retention of observation identity and relevant scope, while preserving the distinction between missing evidence, contradiction, and a previously recorded observation. This question does not establish that an observation is scientifically independent or that a historical HOLD has been resolved.

The current function receives the complete history, so this counterexample challenges a stronger state-sufficiency hypothesis, **not** the declared correctness of the tested function. The positive result remains; the limitation defines the next research question. The public source was re-evaluated on these fixtures; no private product code, durable restart, or native-system behavior is demonstrated here.

This supplementary note leaves the original [method](method.js), [recorded results](RESULTS.txt), and [integrity manifest](SHA256SUMS) unchanged. It does not supersede POC014 or the POC014-1 experiment.
