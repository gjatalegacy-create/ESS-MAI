# POC014-1 — From Counterexample to Methodological Advancement

**ESS-MAI | Bledar Gjata · Gjata Legacy | 24 December 2026**

This is the **challenger of POC014**, not a replacement for its original evidence. It documents how the research proceeds when a passing result is challenged, an observed error becomes a bounded counterexample, and the counterexample changes the method used to investigate the original theory.

**Parent theory:** a failure to obtain evidence is not counterevidence. Evidence about the investigative process, an observation about the proposition, and an unresolved question must remain distinct. This theory is already implemented in a bounded form in AIGovern-Cyber Local; see the [public product description](../../AIGovern-Cyber_Local/README.md). This particular experiment is a newly written, synthetic public research model, not an extract of the commercial Rust system or proof of its current native behavior.

## 1. Preserve the previous result before criticizing it

[POC014, original publication at immutable commit](https://github.com/gjatalegacy-create/ESS-MAI/tree/27fb5656814f290fe7dba29923f2d13c841f4922/publications/poc-scientific-evidence-separation).

- Original JavaScript SHA-256: `48cba8c5491555d96859dc012748a3d0de3594db8f66fe4ada0ab51c1663569c`
- Original recorded output SHA-256: `f156bccc1cbdeeaab06f5950e414119fda1e0a60c9250b72216f5b911823e5d3`
- Fresh Node execution reproduced all nine original cases and identical output bytes. There is no reason to discard that result, and no reason to infer more from it than the tested domain supports.

## 2. Challenge the evidence, not the author

A green result is a claim about a particular test suite, not a license to assume that every reported field or interpretation is right. Before changing the method, we asked three distinct questions:

| Inquiry | Method | What could disprove the claim? |
| --- | --- | --- |
| Source and reproducibility | Read the original publication and reproduce the exact source/output | Source identity or output mismatch |
| Counterexamples | Supply small synthetic cases outside the original well-formed domain | Unsupported identity, category or outcome counted as observation; unsupported input changes result; missing scope distinction |
| Adequacy of the tests | Deliberately change reporting or classification in temporary in-memory copies | A wrong implementation survives the original suite |

The decision was not to overwrite the earlier record. The original nine cases passed under their stated well-formed fixture assumptions. The following weaknesses and domain limitations motivate a successor method; they are **not** a claim that the original nine outcomes were fabricated.

## 3. From observed error to counterexample

A counterexample must name the proposition it defeats, the input that witnesses the difference, and the actual output. It does not automatically defeat a broader theory.

| ID | POC014 observation | Consequence for the successor |
| --- | --- | --- |
| C01 | An observation with an absent identity produces support. | Require a nonempty, explicit observation identity. |
| C02 | An empty identity produces support. | Apply the same requirement to empty identifiers. |
| C03 | An unsupported outcome is counted as a distinct observation, despite having neither valid polarity. | Admit only declared outcome values into the count. |
| C04 | An unrecognized in-scope record kind is silently ignored alongside declared support. | Retain an invalid-input indicator and HOLD. |
| C05 | Two observations with the same claim text but different revisions cannot be distinguished by the original API. Projecting both into its single claim string produces a conflict. | Require the fixture to supply distinct exact scope strings for distinct revisions. This is a representation limitation, not a failure on the original same-claim fixture. |
| C06 | An unsupported outcome alongside support still increases the original observation count. | Invalid records remain visible and prevent a definitive fixture status. |

POC014 assumes valid fixture labels and identities; C01–C04 and C06 deliberately extend beyond that assumption. They falsify stronger input-validation interpretations rather than the original narrow claim. C05 compares different context representations, not the same complete set of inputs. The explicit translation in the challenger makes the loss of scope visible.

**Test-suite counterevidence.** Four selected corruptions of reported fields (text evaluation count, support count, counterevidence count, conflict count) survived the original tests. The original suite detects three of seven selected mutations. This establishes a limitation of those tests: they checked status, observation count and failed-measurement count, not all reported fields. It does not establish that those four fields were wrong in the unmodified implementation.

## 4. Counterevidence changes the research method

Keep the verified result, preserve its counterexamples, revise the experiment and test the revision using the **same counterexamples** plus new controls. The scientific theory is not immune to disproof: if the failure survives the corrected method under the declared assumptions, the claim must be narrowed or revised.

POC014-1 uses explicit fixture scope strings and typed input categories. The fixture supplies a scope containing the revision; the code only compares exact scope strings, not a validated revision schema. For each relevant input, text processing and failed measurement counts remain separate; valid declared observations are grouped by identity, with opposing records for one identity recorded as a conflict. Invalid in-scope records remain visible and make the fixture status HOLD. Other-scope records are counted as excluded rather than conflated. Invalid inputs dominate the resulting fixture status, while valid support, contradiction and conflict counts are retained.

This is an experimental representation choice, not the proprietary ESS-MAI/iZ method. The model assumes plain JSON-like data and explicitly supplied case scope and identities. It neither derives provenance nor authenticates evidence.

## 5. Retest without relying on one test approach

| Check | Observed result |
| --- | ---: |
| Original byte-for-byte result reproduction | 9/9 cases; exact output match |
| Published counterexample witnesses | 6/6 reproduced |
| Successor fixed cases / invalid argument controls | 19/19 |
| Additional JSON type and shape boundary probes | 32/32 |
| Selected mutations of POC014 | 3/7 detected, 4 survived |
| Corresponding seven plus three new selected mutations of successor | 10/10 detected |
| Finite-domain Python relational reference vs actual Node successor | 11,111/11,111 full-field matches |
| Reversal of those ordered sequences | 11,111/11,111 equivalent outcomes |
| Complete challenge and reference run repeated | 3/3 byte-identical outputs |

The Python reference was written separately from the JavaScript implementation, by the same research assistant; it is algorithmically distinct but **not independent human peer review**. Its finite domain is ten predefined record types and every ordered sequence of length zero through four. Repetitions assess determinism, not new independent scientific observations. The mutation result refers only to the explicitly published mutations.

## 6. A counterexample is still open

Two identical declared observations with different IDs can be counted as two in this model. The challenger reproduces this. The correct conclusion is **not** that the observations are independent. Resolving the issue would require trustworthy observation provenance and independence criteria absent from the current fixture.

The private product acceptance record and its source-level tests describe the bounded distinction; no new private runtime run was made for this publication. A successful lexical-simulation gate is not a scientific verdict. Some implementation policies are derivative-specific, so this companion does not attribute every AIGovern-Cyber mechanism to the original ESS-MAI source.

No native AIGovern-Cyber execution, empirical scientific measurement, hardware synchronization, durable restart, or general validity is established. The successor does not implement Light–Quantum–Shadow as native processes, the full GCL constitution, or iZ. It does not authenticate source identity beyond the pinned original source digest, or claim patent novelty or universal correctness.

**Methodological conclusion:** preserve verified positive results and verified counterexamples side by side; use negative evidence to determine what the next method must distinguish. POC014 remains evidence for its original bounded experiment. POC014-1 is evidence of this research iteration: why the method changed, what it now distinguishes, and what remains unsolved.

## Reproduction

Install Node.js and Python 3 (standard library only). From this folder in the ESS-MAI repository:

```sh
node challenge.js
python3 independent_check.py
```

Run `sha256sum -c SHA256SUMS` on a system with that utility to verify the successor files. The challenger reads and verifies the original sibling experiment before executing it; it modifies no files and uses only fixed synthetic observations. It does not import or run the private product. `method.js` is newly authored. `challenge.js` records witnesses, fixed cases and mutation checks. `independent_check.py` compares the actual successor output with a separate finite-domain reference specification.

[Recorded results](RESULTS.txt) and [SHA-256 manifest](SHA256SUMS) anchor this iteration. The runs used Node v24.24.0 and Python 3.12.16 on Linux. Commands were executed locally in the research workspace, not by an external reviewer.

License: Apache-2.0; [repository license](../../LICENSE).
