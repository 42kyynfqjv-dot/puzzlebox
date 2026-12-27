"""Build a portable source archive with a separate offline Git history."""
import argparse
import hashlib
import os
from pathlib import Path
import subprocess
import tempfile
import zipfile

root = Path(__file__).resolve().parents[1]


def git(*args):
    return subprocess.check_output(['git', *args], cwd=root, env={**os.environ, 'TZ':'UTC'})


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path, help='New .zip path outside the project')
    out = parser.parse_args().output.resolve()
    if out.is_relative_to(root) or out.suffix != '.zip' or out.exists():
        raise SystemExit('Pick a new .zip path outside the project.')
    if git('status', '--porcelain') or git('branch','--show-current').strip() != b'main':
        raise SystemExit('Commit or set aside local changes and run this from the main branch.')
    commit = git('rev-parse', 'HEAD').strip().decode()
    files = set(git('ls-files','-z').decode().strip('\0').split('\0'))
    with tempfile.TemporaryDirectory() as tmp:
        bundle = Path(tmp) / 'puzzle-machine.bundle'
        archive = Path(tmp) / 'source.zip'
        # Avoid parallel delta selection varying the packaged bytes between
        # consecutive builds. A small, self-contained history fits easily.
        git('-c','pack.threads=1','-c','pack.useBitmaps=false','-c','pack.window=0',
            'bundle','create',str(bundle),'HEAD','main')
        git('bundle','verify',str(bundle))
        git('archive','--prefix=puzzle-machine/','--format=zip','-9','--output='+str(archive),'HEAD')
        with zipfile.ZipFile(archive,'a') as z:
            names = {x.filename.removeprefix('puzzle-machine/') for x in z.infolist() if not x.is_dir()}
            if files != names:
                raise RuntimeError('Working files and archive differ')
            entry = zipfile.ZipInfo('history/'+bundle.name, z.getinfo('puzzle-machine/README.md').date_time)
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            z.writestr(entry,bundle.read_bytes())
        with zipfile.ZipFile(archive) as z:
            if z.testzip() or z.comment.decode() != commit:
                raise RuntimeError('Archive check failed')
        data = archive.read_bytes()
        with out.open('xb') as f:
            f.write(data)
    print(commit, len(files), 'source files')
    print(hashlib.sha256(data).hexdigest(), out.name)


if __name__ == '__main__':
    main()
