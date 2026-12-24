# POC014-2 — How much history must survive?

**ESS-MAI | Bledar Gjata · Gjata Legacy | 24 December 2026**

The [POC014-1 challenge](../poc-014-1-scientific-evidence-separation/HISTORICAL_STATE_CHALLENGE.md)
shows that two equal reports can diverge after the same observation. We ask which
histories can safely share a state.

## Claim and assumptions

Fix one exact scope. Use finite, append-only histories of plain JSON records
under the [POC014-1 rules](../poc-014-1-scientific-evidence-separation/method.js).
Either outcome may recur for any valid identity. Counts are exact. The
implementation requires safe integer counts and sufficient runtime capacity.

Two histories give identical values for **all nine report fields after every
common continuation**, including the empty one, if and only if they agree on

- the four counts `textEvaluations`, `failedMeasurements`, `invalidRecords` and
  `excludedRecords`
- the set of outcomes seen for each in-scope observation identity.

## Sufficiency

In [method.js](method.js), an absent identity has mask 0. Support contributes
1 and contradiction contributes 2 for valid in-scope observations. For an empty history all counts and masks
are zero. Each new record increments one count or adds its outcome to one
identity by bitwise OR. Addition and set union give the same state across any
batch boundaries. By induction the state preserves all four counts and each
identity's outcome set. Order and observation multiplicity are discarded.
Continuation assumes an unmodified state or a faithful checkpoint. Structural
validation alone cannot establish the origin or completeness of a checkpoint.

Masks 1, 2 and 3 contribute respectively to supporting, contradicting and
conflicting identities. Only the first two contribute to distinct observations.
These totals and the four counts determine the status. Equal states therefore
produce equal reports and remain equal after any common continuation.

## Necessity

Different current reports are distinguished by the empty continuation.
Otherwise the four counts already agree. If the masks differ at identity
`x`, consider appending one observation of `x`. Each entry gives the change
in `(supporting, contradicting, conflictingRecords)`.

| Prior mask at x | Append support | Append contradiction |
| --- | --- | --- |
| 0 — unseen | (+1, 0, 0) | (0, +1, 0) |
| 1 — support only | (0, 0, 0) | (−1, 0, +1) |
| 2 — contradiction only | (0, −1, +1) | (0, 0, 0) |
| 3 — both | (0, 0, 0) | (0, 0, 0) |

Every pair of rows differs in at least one column. Choosing that column
distinguishes the histories in one step, even if both statuses remain
`HOLD_INVALID_INPUT`. Thus every exact implementation must preserve these
distinctions, up to lossless recoding.

## Bound and meaning for K−

For a known universe of *n* identities, all `4^n` mask assignments are reachable
with at most `2n` observations. The masks alone require at least `2n` bits in
a fixed-width encoding. Each counter can be incremented independently without
changing the masks. Allowing values from 0 through *m* gives a total of
`N = 4^n × (m + 1)^4` distinguishable states and a fixed-width lower bound
of `ceil(log2(N))` bits. No fixed bound covers
arbitrarily many identities or unbounded counts. This says nothing about the
byte efficiency of the JSON representation.

For K−, the counterexample rules out resuming exactly from the report alone.
A failed measurement records a limitation of the inquiry. Only an admitted
contradicting observation adds the contradiction bit. The proof establishes
neither the provenance nor the independence of observations. Retractions,
changes of scope, historical HOLD resolution and the truth of the proposition
remain outside this result.
