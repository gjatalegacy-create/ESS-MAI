# SPDX-License-Identifier: Apache-2.0
"""Controlled falsification of the two new Node test suites using temporary copies."""
from pathlib import Path
from tempfile import TemporaryDirectory
from subprocess import run
import shutil

SUITE = Path(__file__).resolve().parent
ROOT = SUITE.parents[1]
V1 = Path('publications/poc-014-1-scientific-evidence-separation')
V2 = Path('publications/poc-014-2-historical-state')
V3 = Path('publications/poc-014-3-negative-knowledge')
MUTANTS = [
    (V2, 'method.js', 'forget sign history', '(state.masks.get(id) || 0) | bits', 'bits'),
    (V2, 'method.js', 'discard conflicts on export', 'rows = [...state.masks].sort',
     'rows = [...state.masks].filter(row=>row[1]!==3).sort'),
    (V2, 'method.js', 'conflicts counted as distinct', 'distinctObservations = supporting + contradicting',
     'distinctObservations = supporting + contradicting + conflictingRecords'),
    (V2, 'method.js', 'accept wrong scope', 'data.scope === scope', 'true'),
    (V2, 'method.js', 'accept duplicate identities', 'row[0] > last', 'row[0] >= last'),
    (V2, 'method.js', 'lose process evidence', 'change.failedMeasurements++', 'change.failedMeasurements+=0'),
    (V2, 'method.js', 'hide invalid input', "status = invalidRecords ?", "status = false ?"),
    (V2, 'method.js', 'allow overflow', 'if (!Number.isSafeInteger(state[k] + change[k]))', 'if (false)'),
    (V3, 'review.js', 'use alias as origin', 'return {...r,id:r.origin}', 'return {...r,id:r.id}'),
    (V3, 'review.js', 'permit label reassignment', 'origins.get(r.id)!==r.origin', 'false'),
    (V3, 'review.js', 'conflicting history eligible', "if (reference.status==='HOLD_CONFLICT')", 'if (false)'),
    (V3, 'review.js', 'invent knowledge for missing observation',
     "return hold('NO_OBSERVATION',missing)", "return {...base,kind:'K-'}"),
    (V3, 'review.js', 'ignore decision role', "role!=='SHADOW'", 'false'),
    (V3, 'review.js', 'ignore proof differences', 'if (!equal(errors,proof.differences))', 'if (false)'),
    (V3, 'journal.js', 'suppress positive replay', "blocked=old.finding.kind==='K-'", 'blocked=true'),
    (V3, 'journal.js', 'score missing history', 'reason,score:null,active:false', 'reason,score:0,active:false'),
    (V3, 'journal.js', 'trust stale pin', ' || !equal(pin,anchor(journal))', ''),
    (V3, 'journal.js', 'skip semantic replay check', 'if (!entry || !equal(entry,item))', 'if (!entry)'),
    (V3, 'journal.js', 'lose retained prefix', 'if (!equal(before,now.slice(0,before.length)))', 'if (false)'),
    (V3, 'journal.js', 'erase candidate revision from key', 'digest({contract,task})',
     'digest({contract,task:{...task,candidate:task.candidate.name}})'),
]


def main():
    with TemporaryDirectory(prefix='poc014-tests-') as folder:
        temp = Path(folder)
        for version in (V1, V2, V3):
            (temp / version).mkdir(parents=True)
            for source in (ROOT / version).glob('*.js'):
                shutil.copyfile(source, temp / version / source.name)
        for version in (V2, V3):
            command = ['node', 'experiment.js']
            run(command, cwd=temp / version, check=True, capture_output=True)
            detected = 0
            for target, name, label, original, replacement in MUTANTS:
                if target != version:
                    continue
                file = temp / target / name
                data = file.read_bytes()
                if data.count(original.encode()) != 1:
                    raise ValueError(f'Ambiguous mutation site {label}')
                try:
                    file.write_bytes(data.replace(original.encode(), replacement.encode()))
                    trial = run(command, cwd=temp / version, capture_output=True)
                    if trial.returncode == 0 or b'ERR_ASSERTION' not in trial.stderr:
                        raise RuntimeError(f'Expected an assertion failure for {label}\n{trial.stderr[:500]!r}')
                    detected += 1
                finally:
                    file.write_bytes(data)
            print(f'{version.name} detected {detected}/{detected} selected mutations by assertion.')
    print('All unchanged controls passed. These selected faults do not measure universal coverage.')


if __name__ == '__main__':
    main()
