#!/usr/bin/env python3
"""Stamp every local CSS/JS link in index.html with a hash of the file's contents.

Browsers cache css/styles.css and js/*.js. Each link carries ?v=<hash>, so the URL only
changes when the file does: visitors always get fresh files after an edit, and keep the
cached copy otherwise. Run it before committing:

    python3 tools/version-assets.py
"""
import hashlib
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
INDEX = ROOT / 'index.html'
PATTERN = re.compile(r'((?:href|src)=")((?:css|js)/[\w./-]+\.(?:css|js))(?:\?v=[\w]+)?(")')


def stamp(match):
    path = ROOT / match.group(2)
    if not path.exists():
        return match.group(0)
    digest = hashlib.sha1(path.read_bytes()).hexdigest()[:8]
    return f'{match.group(1)}{match.group(2)}?v={digest}{match.group(3)}'


html = INDEX.read_text(encoding='utf-8')
new = PATTERN.sub(stamp, html)
if new != html:
    INDEX.write_text(new, encoding='utf-8')
for m in PATTERN.finditer(new):
    print(m.group(2), '->', re.search(r'\?v=(\w+)', m.group(0)).group(1) if '?v=' in m.group(0) else '(no file)')
