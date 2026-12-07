# tools/check_pages.py — static checks for the no-build rules (SPEC section 4). Run from anywhere:
#   python tools/check_pages.py
# For every page: each <script src> exists; no top-level const/let/class/function name is declared twice
# across the page's scripts; no script uses fetch( / XMLHttpRequest / import / export.
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = ['map.html', 'wardrobe.html', 'stage.html', 'dorm.html', 'parents.html']
DECL = re.compile(r'^(?:const|let|var|class|function)\s+([A-Za-z_$][\w$]*)', re.M)
BANNED = re.compile(r'\bfetch\(|XMLHttpRequest|^\s*import\s|^\s*export\s', re.M)
SKIP_SCAN = ('spine-webcomponents', 'kpop_char.js')   # vendored / generated

problems = 0
for page in PAGES:
    html = open(os.path.join(ROOT, page), encoding='utf8').read()
    srcs = re.findall(r'<script src="([^"]+)"', html)
    seen = {}
    for src in srcs:
        path = os.path.join(ROOT, src)
        if not os.path.exists(path):
            print(f'{page}: missing script {src}'); problems += 1; continue
        if any(s in src for s in SKIP_SCAN):
            continue
        text = open(path, encoding='utf8').read()
        for name in DECL.findall(text):
            if name in seen:
                print(f'{page}: {name} declared in {seen[name]} and {src}'); problems += 1
            else:
                seen[name] = src
        if BANNED.search(text):
            print(f'{page}: {src} uses fetch/XMLHttpRequest/import/export'); problems += 1
    print(f'{page}: {len(srcs)} scripts, {len(seen)} top-level names')
print('OK' if not problems else f'{problems} problem(s)')
sys.exit(1 if problems else 0)
