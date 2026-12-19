"""files.json - every file the game needs at run time, with its size and a hash, for the Windows edition's installer and updater
(install/Setup.cmd, install/launcher.ps1) and for the service worker's offline copy (sw.js). Run before every publish:

    python3 tools/mkfiles.py

Leaves out what only the tools use: tools/, the source models (models/), the README and the repository's own files."""
import hashlib, json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP_DIRS = ('tools/', 'models/', '.github/')
SKIP_FILES = {'README.md', 'files.json', '.gitignore', '.nojekyll'}


def main():
    out = subprocess.run(['git', 'ls-files', '-z'], cwd=ROOT, capture_output=True, check=True).stdout.decode('utf-8')
    paths = sorted(p for p in out.split('\0') if p and not p.startswith(SKIP_DIRS) and p not in SKIP_FILES)
    files, total = [], 0
    for p in paths:
        fp = os.path.join(ROOT, p)
        if not os.path.isfile(fp):
            continue
        b = open(fp, 'rb').read()
        files.append([p, len(b), hashlib.sha1(b).hexdigest()[:16]])
        total += len(b)
    ver = json.load(open(os.path.join(ROOT, 'version.json'), encoding='utf-8')).get('version', '')
    json.dump({'version': ver, 'bytes': total, 'files': files}, open(os.path.join(ROOT, 'files.json'), 'w', encoding='utf-8'), separators=(',', ':'))
    print('files.json:', len(files), 'files,', round(total / 1e6, 1), 'MB, version', ver)


if __name__ == '__main__':
    sys.exit(main())
