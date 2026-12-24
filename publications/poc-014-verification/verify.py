# SPDX-License-Identifier: Apache-2.0
"""Read-only reproduction of the POC014 series. Work files live in the OS temp directory."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys

SUITE = Path(__file__).resolve().parent
ROOT = SUITE.parents[1]
V0 = ROOT / 'publications/poc-scientific-evidence-separation'
V1 = ROOT / 'publications/poc-014-1-scientific-evidence-separation'
V2 = ROOT / 'publications/poc-014-2-historical-state'
V3 = ROOT / 'publications/poc-014-3-negative-knowledge'


def require(ok, message):
    if not ok:
        raise ValueError(message)


def check_manifest(folder, manifest=None):
    seen = set()
    for line in (manifest or folder / 'SHA256SUMS').read_text('utf-8').splitlines():
        expected, name = line.split('  ', 1)
        file = (folder / name).resolve()
        require(folder in file.parents and name not in seen, name)
        require(hashlib.sha256(file.read_bytes()).hexdigest() == expected, name)
        seen.add(name)
    require(seen, 'empty manifest')
    return seen


def check_origins():
    upstream = json.loads((SUITE / 'UPSTREAM.json').read_bytes())
    for name, blob in upstream['git_blobs'].items():
        path = (ROOT / name).resolve()
        require(ROOT in path.parents, name)
        data = path.read_bytes()
        header = b'blob ' + str(len(data)).encode() + bytes([0])
        require(hashlib.sha1(header + data).hexdigest() == blob, name)
    require(len(upstream['git_blobs']) == 11, 'upstream file count')
    check_manifest(V1)
    print('11 upstream Git blobs and the POC014-1 SHA-256 manifest matched.')


def run(folder, *cmd):
    return subprocess.run(cmd, cwd=folder, stdout=subprocess.PIPE, check=True).stdout.replace(b'\r\n', b'\n')


def exercise():
    python = [sys.executable, '-B']
    node = ['node']
    original = run(V0, *node, 'experiment.js')
    require(original == (V0 / 'RESULTS.txt').read_bytes(), 'POC014 output differs')
    challenge = run(V1, *node, 'challenge.js') + run(V1, *python, 'independent_check.py')
    require(challenge == (V1 / 'RESULTS.txt').read_bytes(), 'POC014-1 output differs')
    print('Original POC014 and POC014-1 outputs reproduced with LF line endings.')
    two = run(V2, *node, 'experiment.js') + run(V2, *python, 'independent_check.py')
    raw = run(V3, *node, 'experiment.js', '--trace')
    start = raw.index(b'{\n  "continuation"')
    trace = raw[start:]
    json.loads(trace)
    three = raw[:start] + run(V3, *python, 'independent_check.py')
    mutants = run(SUITE, *python, 'mutations.py')
    return {V2 / 'RESULTS.txt': two, V3 / 'RESULTS.txt': three,
            V3 / 'TRACE.json': trace, SUITE / 'MUTATIONS.txt': mutants}


def main():
    require(__debug__, 'Use Python without -O or -OO')
    checked = check_manifest(ROOT, SUITE / 'SHA256SUMS')
    for folder in (V2, V3):
        local = check_manifest(folder)
        require(all((folder / name).relative_to(ROOT).as_posix() in checked for name in local),
                'untracked local entry')
    print(f'{len(checked)} series SHA-256 entries and both new manifests matched.')
    check_origins()
    for file, data in exercise().items():
        require(data == file.read_bytes(), f'output differs in {file}')
        if file.suffix == '.txt':
            print(data.decode('utf-8'), end='')
    print('PASS. Recorded results, selected mutation checks and the complete trace reproduced.')


if __name__ == '__main__':
    main()
